// 姓名：【徐昕妤】 | 学号：【24001010927】 |
// 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// Supabase Edge Function: xu-api 统一接口层

import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
};

const JSON_HEADERS = {
  ...CORS,
  "Content-Type": "application/json; charset=utf-8",
  "Connection": "keep-alive",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") || "";

const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const anon = createClient(SUPABASE_URL, ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function ok(data: unknown) {
  return new Response(JSON.stringify({ code: 0, message: "ok", data }), {
    status: 200,
    headers: JSON_HEADERS,
  });
}

function fail(code: number, message: string) {
  return new Response(JSON.stringify({ code, message, data: null }), {
    status: 200,
    headers: JSON_HEADERS,
  });
}

async function bodyOf(req: Request): Promise<Record<string, unknown>> {
  try {
    const text = await req.text();
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

function pageParams(url: URL) {
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const size = Math.min(50, Math.max(1, Number(url.searchParams.get("size") || 12)));
  return { page, size, from: (page - 1) * size, to: page * size - 1 };
}

function mapBook(row: Record<string, unknown>) {
  const category = row.xu_categories as { xu_name?: string } | null;
  return {
    ...row,
    xu_category_name: category?.xu_name || "",
    xu_categories: undefined,
  };
}

function likeValue(keyword: string) {
  return `%${keyword.replace(/[%_]/g, "")}%`;
}

async function getAuth(req: Request) {
  const header = req.headers.get("Authorization") || "";
  const token = header.replace(/^Bearer\s+/i, "").trim();
  if (!token || token === ANON_KEY) {
    return null;
  }
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) {
    return null;
  }
  const { data: profile } = await admin
    .from("xu_profiles")
    .select("*")
    .eq("id", data.user.id)
    .maybeSingle();
  return { authUser: data.user, profile };
}

async function requireAdmin(req: Request) {
  const auth = await getAuth(req);
  if (!auth) {
    return { error: fail(401, "未登录") };
  }
  if (!auth.profile || auth.profile.xu_role !== "admin") {
    return { error: fail(403, "无权限") };
  }
  return { auth };
}

const BOOK_FIELDS = [
  "xu_title", "xu_subtitle", "xu_author", "xu_publisher", "xu_publish_date",
  "xu_isbn", "xu_cover", "xu_category_id", "xu_rating", "xu_rating_count",
  "xu_price", "xu_summary", "xu_detail", "xu_tags", "xu_views", "xu_status",
];
const CATEGORY_FIELDS = ["xu_name", "xu_slug", "xu_desc", "xu_sort"];
const REVIEW_FIELDS = ["xu_book_id", "xu_user_id", "xu_rating", "xu_content", "xu_likes", "xu_status"];
const USER_FIELDS = ["xu_nickname", "xu_email", "xu_avatar", "xu_bio", "xu_role", "xu_status"];

function pick(body: Record<string, unknown>, fields: string[]) {
  const result: Record<string, unknown> = {};
  for (const field of fields) {
    if (body[field] !== undefined) {
      result[field] = body[field];
    }
  }
  if (typeof result.xu_tags === "string") {
    result.xu_tags = (result.xu_tags as string)
      .split(/[,，\s]+/)
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return result;
}

async function listBooks(url: URL) {
  const { page, size, from, to } = pageParams(url);
  const category = Number(url.searchParams.get("category") || 0);
  const keyword = (url.searchParams.get("kw") || url.searchParams.get("keyword") || "").trim();
  const sort = url.searchParams.get("sort") || "default";

  let query = admin
    .from("xu_books")
    .select("*, xu_categories(xu_name)", { count: "exact" })
    .eq("xu_status", "on");

  if (category > 0) {
    query = query.eq("xu_category_id", category);
  }
  if (keyword) {
    query = query.or(`xu_title.ilike.${likeValue(keyword)},xu_author.ilike.${likeValue(keyword)}`);
  }

  if (sort === "rating") {
    query = query.order("xu_rating", { ascending: false });
  } else if (sort === "price") {
    query = query.order("xu_price", { ascending: true });
  } else if (sort === "views") {
    query = query.order("xu_views", { ascending: false });
  } else if (sort === "new") {
    query = query.order("xu_created_at", { ascending: false });
  } else {
    query = query.order("id", { ascending: true });
  }

  const { data, error, count } = await query.range(from, to);
  if (error) {
    throw error;
  }
  return ok({
    total: count || 0,
    page,
    size,
    list: (data || []).map(mapBook),
  });
}

async function detailBook(url: URL, req: Request) {
  const id = Number(url.searchParams.get("id") || 0);
  if (!id) {
    return fail(400, "缺少图书 id");
  }
  const { data: book, error } = await admin
    .from("xu_books")
    .select("*, xu_categories(xu_name)")
    .eq("id", id)
    .eq("xu_status", "on")
    .maybeSingle();
  if (error) {
    throw error;
  }
  if (!book) {
    return fail(404, "图书不存在");
  }

  const [{ data: reviews }, { data: relatedRows }] = await Promise.all([
    admin
      .from("xu_reviews")
      .select("*, xu_profiles(xu_nickname, xu_avatar)")
      .eq("xu_book_id", id)
      .eq("xu_status", "published")
      .order("xu_created_at", { ascending: false })
      .limit(20),
    admin
      .from("xu_books")
      .select("id, xu_title, xu_cover, xu_rating, xu_author")
      .eq("xu_category_id", book.xu_category_id)
      .eq("xu_status", "on")
      .neq("id", id)
      .order("xu_rating", { ascending: false })
      .limit(4),
  ]);

  let related = relatedRows || [];
  if (related.length < 4) {
    const excludeIds = [id, ...related.map((item) => item.id)];
    const { data: extra } = await admin
      .from("xu_books")
      .select("id, xu_title, xu_cover, xu_rating, xu_author")
      .eq("xu_status", "on")
      .not("id", "in", `(${excludeIds.join(",")})`)
      .order("xu_rating", { ascending: false })
      .limit(4 - related.length);
    related = [...related, ...(extra || [])];
  }

  const mappedReviews = (reviews || []).map((review) => {
    const profile = review.xu_profiles as { xu_nickname?: string; xu_avatar?: string } | null;
    return {
      ...review,
      xu_nickname: profile?.xu_nickname || "书友",
      xu_avatar: profile?.xu_avatar || "./images/xu_avatar_default.svg",
      xu_profiles: undefined,
    };
  });

  let favorited = false;
  const auth = await getAuth(req);
  if (auth?.profile) {
    const { data: favorite } = await admin
      .from("xu_favorites")
      .select("id")
      .eq("xu_user_id", auth.profile.id)
      .eq("xu_book_id", id)
      .maybeSingle();
    favorited = !!favorite;
  }

  admin.from("xu_books").update({ xu_views: (book.xu_views || 0) + 1 }).eq("id", id).then(() => {});

  return ok({
    book: mapBook(book),
    reviews: mappedReviews,
    related: related || [],
    favorited,
  });
}

async function searchBooks(url: URL) {
  const { page, size, from, to } = pageParams(url);
  const keyword = (url.searchParams.get("kw") || "").trim();
  if (!keyword) {
    return ok({ total: 0, page, size, list: [] });
  }
  const { data, error, count } = await admin
    .from("xu_books")
    .select("*, xu_categories(xu_name)", { count: "exact" })
    .eq("xu_status", "on")
    .or(`xu_title.ilike.${likeValue(keyword)},xu_author.ilike.${likeValue(keyword)}`)
    .order("xu_rating", { ascending: false })
    .range(from, to);
  if (error) {
    throw error;
  }
  return ok({ total: count || 0, page, size, list: (data || []).map(mapBook) });
}

async function listNews(url: URL) {
  const { page, size, from, to } = pageParams(url);
  const category = (url.searchParams.get("category") || "").trim();
  const isTop = url.searchParams.get("isTop") || url.searchParams.get("is_top") || "";
  const keyword = (url.searchParams.get("kw") || "").trim();

  let query = admin.from("xu_news").select("*", { count: "exact" });
  if (category && category !== "全部") {
    query = query.eq("xu_category", category);
  }
  if (isTop === "true" || isTop === "1") {
    query = query.eq("xu_is_top", true);
  }
  if (keyword) {
    query = query.or(`xu_title.ilike.${likeValue(keyword)},xu_summary.ilike.${likeValue(keyword)}`);
  }
  query = query
    .order("xu_is_top", { ascending: false })
    .order("xu_published_at", { ascending: false })
    .range(from, to);

  const { data, error, count } = await query;
  if (error) {
    throw error;
  }
  return ok({ total: count || 0, page, size, list: data || [] });
}

async function listBookReviews(url: URL) {
  const { page, size, from, to } = pageParams(url);
  const bookId = Number(url.searchParams.get("bookId") || url.searchParams.get("book_id") || 0);
  if (!bookId) {
    return fail(400, "缺少图书 id");
  }
  const { data, error, count } = await admin
    .from("xu_reviews")
    .select("*, xu_profiles(xu_nickname, xu_avatar)", { count: "exact" })
    .eq("xu_book_id", bookId)
    .eq("xu_status", "published")
    .order("xu_created_at", { ascending: false })
    .range(from, to);
  if (error) {
    throw error;
  }
  const list = (data || []).map((review) => {
    const profile = review.xu_profiles as { xu_nickname?: string; xu_avatar?: string } | null;
    return {
      ...review,
      xu_nickname: profile?.xu_nickname || "书友",
      xu_avatar: profile?.xu_avatar || "./images/xu_avatar_default.svg",
      xu_profiles: undefined,
    };
  });
  return ok({ total: count || 0, page, size, list });
}

async function register(req: Request) {
  const body = await bodyOf(req);
  const nickname = String(body.xu_nickname || "").trim();
  const email = String(body.xu_email || "").trim().toLowerCase();
  const password = String(body.xu_password || "");

  if (nickname.length < 2 || nickname.length > 20) {
    return fail(400, "昵称需为 2-20 个字符");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail(400, "邮箱格式不正确");
  }
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return fail(400, "密码至少 8 位，且包含字母和数字");
  }

  const { data: existing } = await admin
    .from("xu_profiles")
    .select("id")
    .or(`xu_email.eq.${email},xu_nickname.eq.${nickname}`)
    .maybeSingle();
  if (existing) {
    return fail(409, "邮箱或昵称已被注册");
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { xu_nickname: nickname },
  });
  if (createError || !created.user) {
    console.error("创建用户失败：", createError);
    return fail(409, createError?.message || "注册失败");
  }

  const profile = {
    id: created.user.id,
    xu_nickname: nickname,
    xu_email: email,
    xu_avatar: "./images/xu_avatar_default.svg",
    xu_bio: "这个人很懒，还没有写简介。",
    xu_role: "user",
    xu_status: "active",
  };
  const { error: profileError } = await admin.from("xu_profiles").insert(profile);
  if (profileError) {
    console.error("写入用户资料失败：", profileError);
    await admin.auth.admin.deleteUser(created.user.id);
    return fail(500, "注册失败，请稍后重试");
  }

  const { data: session, error: loginError } = await anon.auth.signInWithPassword({ email, password });
  if (loginError || !session.session) {
    return ok({ user: profile, access_token: "" });
  }
  return ok({ user: profile, access_token: session.session.access_token });
}

async function login(req: Request) {
  const body = await bodyOf(req);
  const email = String(body.xu_email || "").trim().toLowerCase();
  const password = String(body.xu_password || "");
  if (!email || !password) {
    return fail(400, "请输入邮箱和密码");
  }
  const { data, error } = await anon.auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    return fail(401, "邮箱或密码错误");
  }
  const { data: profile, error: profileError } = await admin
    .from("xu_profiles")
    .select("*")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError) {
    throw profileError;
  }
  if (!profile) {
    return fail(401, "用户资料不存在，请联系管理员");
  }
  if (profile.xu_status === "disabled") {
    return fail(403, "账号已被禁用");
  }
  return ok({ access_token: data.session.access_token, user: profile });
}

async function me(req: Request) {
  const auth = await getAuth(req);
  if (!auth?.profile) {
    return fail(401, "未登录");
  }
  if (auth.profile.xu_status === "disabled") {
    return fail(403, "账号已被禁用");
  }
  return ok({ user: auth.profile });
}

async function updateProfile(req: Request) {
  const auth = await getAuth(req);
  if (!auth?.profile) {
    return fail(401, "未登录");
  }
  const body = await bodyOf(req);
  const payload = pick(body, ["xu_nickname", "xu_bio", "xu_avatar"]);
  if (!Object.keys(payload).length) {
    return fail(400, "没有可更新的字段");
  }
  if (payload.xu_nickname !== undefined) {
    const nickname = String(payload.xu_nickname).trim();
    if (nickname.length < 2 || nickname.length > 20) {
      return fail(400, "昵称需为 2-20 个字符");
    }
    payload.xu_nickname = nickname;
  }
  const { data, error } = await admin
    .from("xu_profiles")
    .update(payload)
    .eq("id", auth.profile.id)
    .select()
    .single();
  if (error) {
    console.error("更新资料失败：", error);
    return fail(409, error.message || "保存失败");
  }
  return ok({ user: data });
}

async function listFavorites(req: Request) {
  const auth = await getAuth(req);
  if (!auth?.profile) {
    return fail(401, "未登录");
  }
  const { data, error } = await admin
    .from("xu_favorites")
    .select("id, xu_created_at, xu_books(id, xu_title, xu_author, xu_cover, xu_rating, xu_price)")
    .eq("xu_user_id", auth.profile.id)
    .order("xu_created_at", { ascending: false });
  if (error) {
    throw error;
  }
  return ok({ list: data || [] });
}

async function addFavorite(req: Request) {
  const auth = await getAuth(req);
  if (!auth?.profile) {
    return fail(401, "未登录");
  }
  const body = await bodyOf(req);
  const bookId = Number(body.xu_book_id || body.book_id || 0);
  if (!bookId) {
    return fail(400, "缺少图书 id");
  }
  const { error } = await admin
    .from("xu_favorites")
    .upsert(
      { xu_user_id: auth.profile.id, xu_book_id: bookId },
      { onConflict: "xu_user_id,xu_book_id", ignoreDuplicates: true },
    );
  if (error) {
    throw error;
  }
  return ok({ favorited: true });
}

async function removeFavorite(req: Request, url: URL, pathBookId?: string) {
  const auth = await getAuth(req);
  if (!auth?.profile) {
    return fail(401, "未登录");
  }
  const bookId = Number(pathBookId || url.searchParams.get("book_id") || url.searchParams.get("bookId") || 0);
  if (!bookId) {
    return fail(400, "缺少图书 id");
  }
  const { error } = await admin
    .from("xu_favorites")
    .delete()
    .eq("xu_user_id", auth.profile.id)
    .eq("xu_book_id", bookId);
  if (error) {
    throw error;
  }
  return ok({ favorited: false });
}

async function listUserReviews(req: Request) {
  const auth = await getAuth(req);
  if (!auth?.profile) {
    return fail(401, "未登录");
  }
  const { data, error } = await admin
    .from("xu_reviews")
    .select("*, xu_books(id, xu_title, xu_cover)")
    .eq("xu_user_id", auth.profile.id)
    .order("xu_created_at", { ascending: false });
  if (error) {
    throw error;
  }
  return ok({ list: data || [] });
}

async function addUserReview(req: Request) {
  const auth = await getAuth(req);
  if (!auth?.profile) {
    return fail(401, "未登录");
  }
  const body = await bodyOf(req);
  const bookId = Number(body.xu_book_id || body.book_id || 0);
  const content = String(body.xu_content || body.content || "").trim();
  const rating = Number(body.xu_rating || body.rating || 0);
  if (!bookId || content.length < 5) {
    return fail(400, "请填写完整的书评内容");
  }
  if (content.length > 500) {
    return fail(400, "书评内容不能超过 500 字");
  }
  if (rating < 0 || rating > 10) {
    return fail(400, "评分需在 0-10 之间");
  }
  const { data, error } = await admin
    .from("xu_reviews")
    .insert({
      xu_book_id: bookId,
      xu_user_id: auth.profile.id,
      xu_rating: rating,
      xu_content: content,
      xu_status: "published",
    })
    .select()
    .single();
  if (error) {
    throw error;
  }
  return ok({ review: data });
}

async function deleteUserReview(req: Request, url: URL, pathId?: string) {
  const auth = await getAuth(req);
  if (!auth?.profile) {
    return fail(401, "未登录");
  }
  const id = Number(pathId || url.searchParams.get("id") || 0);
  if (!id) {
    return fail(400, "缺少书评 id");
  }
  const { error } = await admin
    .from("xu_reviews")
    .delete()
    .eq("id", id)
    .eq("xu_user_id", auth.profile.id);
  if (error) {
    throw error;
  }
  return ok({ deleted: true });
}

async function adminList(resource: string, url: URL) {
  const { page, size, from, to } = pageParams(url);
  const keyword = (url.searchParams.get("kw") || "").trim();
  const table = resource === "users" ? "xu_profiles" : `xu_${resource}`;
  let select = "*";
  if (resource === "books") select = "*, xu_categories(xu_name)";
  if (resource === "categories") select = "*, xu_books(count)";
  if (resource === "reviews") select = "*, xu_books(xu_title), xu_profiles(xu_nickname)";

  let query = admin.from(table).select(select, { count: "exact" });
  if (keyword) {
    if (resource === "books") {
      query = query.or(`xu_title.ilike.${likeValue(keyword)},xu_author.ilike.${likeValue(keyword)}`);
    } else if (resource === "categories") {
      query = query.ilike("xu_name", likeValue(keyword));
    } else if (resource === "reviews") {
      query = query.ilike("xu_content", likeValue(keyword));
    } else {
      query = query.or(`xu_nickname.ilike.${likeValue(keyword)},xu_email.ilike.${likeValue(keyword)}`);
    }
  }

  const status = (url.searchParams.get("status") || "").trim();
  if (resource === "reviews" && status) {
    query = query.eq("xu_status", status);
  }
  if (resource === "users" && status) {
    query = query.eq("xu_status", status);
  }

  if (resource === "categories") {
    query = query.order("xu_sort", { ascending: true });
  } else if (resource === "books") {
    query = query.order("id", { ascending: false });
  } else {
    query = query.order("xu_created_at", { ascending: false });
  }

  const { data, error, count } = await query.range(from, to);
  if (error) {
    throw error;
  }

  const list = (data || []).map((row: Record<string, unknown>) => {
    if (resource === "books") {
      return mapBook(row);
    }
    if (resource === "categories") {
      const counts = row.xu_books as Array<{ count: number }> | null;
      return { ...row, xu_book_count: counts?.[0]?.count || 0, xu_books: undefined };
    }
    if (resource === "reviews") {
      const book = row.xu_books as { xu_title?: string } | null;
      const profile = row.xu_profiles as { xu_nickname?: string } | null;
      return {
        ...row,
        xu_book_title: book?.xu_title || "",
        xu_nickname: profile?.xu_nickname || "",
        xu_books: undefined,
        xu_profiles: undefined,
      };
    }
    return row;
  });

  return ok({ total: count || 0, page, size, list });
}

async function adminCreate(resource: string, req: Request) {
  const body = await bodyOf(req);
  const fields = resource === "books" ? BOOK_FIELDS
    : resource === "categories" ? CATEGORY_FIELDS
    : resource === "reviews" ? REVIEW_FIELDS
    : USER_FIELDS;
  const payload = pick(body, fields);

  if (resource === "books") {
    if (!payload.xu_title || !payload.xu_author || !payload.xu_cover || !payload.xu_summary || !payload.xu_detail) {
      return fail(400, "书名、作者、封面、摘要与详情为必填项");
    }
  }
  if (resource === "categories") {
    if (!payload.xu_name || !payload.xu_slug) {
      return fail(400, "分类名称与 slug 为必填项");
    }
  }
  if (resource === "reviews") {
    if (!payload.xu_book_id || !payload.xu_user_id || !payload.xu_content) {
      return fail(400, "图书、用户与书评内容为必填项");
    }
  }
  if (resource === "users") {
    if (!payload.xu_nickname || !payload.xu_email) {
      return fail(400, "昵称与邮箱为必填项");
    }
    payload.id = crypto.randomUUID();
    payload.xu_avatar = payload.xu_avatar || "./images/xu_avatar_default.svg";
    payload.xu_role = payload.xu_role || "user";
    payload.xu_status = payload.xu_status || "active";
  }

  const table = resource === "users" ? "xu_profiles" : `xu_${resource}`;
  const { data, error } = await admin.from(table).insert(payload).select().single();
  if (error) {
    console.error("新增失败：", error);
    return fail(409, error.message || "新增失败");
  }
  return ok({ item: data });
}

async function adminUpdate(resource: string, id: string, req: Request, auth: { profile: { id: string } }) {
  const body = await bodyOf(req);
  const fields = resource === "books" ? BOOK_FIELDS
    : resource === "categories" ? CATEGORY_FIELDS
    : resource === "reviews" ? REVIEW_FIELDS
    : USER_FIELDS;
  const payload = pick(body, fields);
  if (!Object.keys(payload).length) {
    return fail(400, "没有可更新的字段");
  }
  if (resource === "users" && id === auth.profile.id && payload.xu_role && payload.xu_role !== "admin") {
    return fail(400, "不能取消当前登录管理员的角色");
  }
  const table = resource === "users" ? "xu_profiles" : `xu_${resource}`;
  const { data, error } = await admin.from(table).update(payload).eq("id", id).select().single();
  if (error) {
    console.error("更新失败：", error);
    return fail(409, error.message || "更新失败");
  }
  return ok({ item: data });
}

async function adminDelete(resource: string, id: string, auth: { profile: { id: string } }) {
  if (resource === "users" && id === auth.profile.id) {
    return fail(400, "不能删除当前登录的管理员");
  }
  const table = resource === "users" ? "xu_profiles" : `xu_${resource}`;
  const { error } = await admin.from(table).delete().eq("id", id);
  if (error) {
    console.error("删除失败：", error);
    return fail(409, error.message || "删除失败");
  }
  return ok({ deleted: true });
}

async function stats() {
  const sevenDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString();
  const [books, categories, users, reviews, categoryRows, recentReviews, recentUsers, topViewed] = await Promise.all([
    admin.from("xu_books").select("*", { count: "exact", head: true }),
    admin.from("xu_categories").select("*", { count: "exact", head: true }),
    admin.from("xu_profiles").select("*", { count: "exact", head: true }),
    admin.from("xu_reviews").select("*", { count: "exact", head: true }),
    admin.from("xu_books").select("xu_category_id, xu_categories(xu_name)").eq("xu_status", "on"),
    admin.from("xu_reviews").select("xu_created_at").gte("xu_created_at", sevenDaysAgo),
    admin.from("xu_profiles").select("xu_created_at").gte("xu_created_at", sevenDaysAgo),
    admin.from("xu_books").select("id, xu_title, xu_views").order("xu_views", { ascending: false }).limit(5),
  ]);

  const categoryMap = new Map<string, number>();
  (categoryRows.data || []).forEach((row: Record<string, unknown>) => {
    const category = row.xu_categories as { xu_name?: string } | null;
    const name = category?.xu_name || "未分类";
    categoryMap.set(name, (categoryMap.get(name) || 0) + 1);
  });

  const days: Array<{ date: string; reviews: number; users: number }> = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push({
      date: `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`,
      reviews: 0,
      users: 0,
    });
  }
  function addRecent(rows: Array<{ xu_created_at: string }> | null, field: "reviews" | "users") {
    (rows || []).forEach((row) => {
      const date = new Date(row.xu_created_at);
      const key = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      const target = days.find((item) => item.date === key);
      if (target) {
        target[field] += 1;
      }
    });
  }
  addRecent(recentReviews.data as Array<{ xu_created_at: string }>, "reviews");
  addRecent(recentUsers.data as Array<{ xu_created_at: string }>, "users");

  const ratingRows = await admin.from("xu_books").select("xu_rating").eq("xu_status", "on");
  const buckets = [
    { range: "7.0 以下", count: 0 },
    { range: "7.0-7.9", count: 0 },
    { range: "8.0-8.9", count: 0 },
    { range: "9.0 以上", count: 0 },
  ];
  (ratingRows.data || []).forEach((row: { xu_rating: number }) => {
    const rating = Number(row.xu_rating);
    if (rating < 7) buckets[0].count += 1;
    else if (rating < 8) buckets[1].count += 1;
    else if (rating < 9) buckets[2].count += 1;
    else buckets[3].count += 1;
  });

  return ok({
    cards: {
      books: books.count || 0,
      categories: categories.count || 0,
      users: users.count || 0,
      reviews: reviews.count || 0,
    },
    categoryDist: Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value })),
    recent7: days,
    ratingDist: buckets,
    topViewed: topViewed.data || [],
  });
}

async function callLLM(messages: Array<{ role: string; content: string }>, maxTokens = 300) {
  let key = Deno.env.get("SILICONFLOW_API_KEY") || "";
  if (!key) {
    const { data: config } = await admin
      .from("xu_config")
      .select("xu_value")
      .eq("xu_key", "SILICONFLOW_API_KEY")
      .maybeSingle();
    key = config?.xu_value || "";
  }
  if (!key) {
    throw new Error("未配置 SILICONFLOW_API_KEY");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch("https://api.siliconflow.cn/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "deepseek-ai/DeepSeek-V4-Flash",
        messages,
        temperature: 0.7,
        max_tokens: maxTokens,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`LLM 接口返回 ${response.status}`);
    }
    const data = await response.json();
    return String(data.choices?.[0]?.message?.content || "");
  } finally {
    clearTimeout(timer);
  }
}

function parseModelJson(text: string) {
  const cleaned = text.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("模型返回不是 JSON");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function aiGuide(req: Request) {
  const auth = await getAuth(req);
  if (!auth) {
    return fail(401, "未登录");
  }
  const body = await bodyOf(req);
  const bookId = Number(body.book_id || body.id || 0);
  if (!bookId) {
    return fail(400, "缺少图书 id");
  }
  const { data: book, error } = await admin.from("xu_books").select("*").eq("id", bookId).maybeSingle();
  if (error || !book) {
    return fail(404, "图书不存在");
  }
  const fallbackTags = (book.xu_tags || []).slice(0, 3);
  const fallback = {
    guide: String(book.xu_summary || "").slice(0, 120),
    tags: fallbackTags,
    source: "fallback",
  };
  try {
    const content = await callLLM([
      {
        role: "system",
        content: "你是资深图书编辑。请根据图书信息生成 80-120 字中文导读，并提炼 3 个标签。只输出 JSON：{\"guide\":\"...\",\"tags\":[\"...\"]}，不要输出其他内容。",
      },
      {
        role: "user",
        content: `书名：${book.xu_title}；作者：${book.xu_author}；分类：${book.xu_category_id}；简介：${book.xu_summary}`,
      },
    ], 300);
    const parsed = parseModelJson(content);
    if (!parsed.guide) {
      throw new Error("模型未返回导读");
    }
    return ok({
      guide: String(parsed.guide).slice(0, 240),
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 3).map(String) : fallbackTags,
      source: "ai",
    });
  } catch (error) {
    console.error("AI 导读失败，使用降级文案：", error);
    return ok(fallback);
  }
}

async function aiRecommend(req: Request) {
  const body = await bodyOf(req);
  const keyword = String(body.kw || body.keyword || "").trim();
  if (!keyword) {
    return fail(400, "缺少关键词");
  }
  const { data: candidates } = await admin
    .from("xu_books")
    .select("id, xu_title, xu_author, xu_rating, xu_tags")
    .eq("xu_status", "on")
    .order("xu_rating", { ascending: false })
    .limit(20);

  const fallbackIds = (candidates || [])
    .filter((book) => String(book.xu_title).includes(keyword) ||
      String(book.xu_author).includes(keyword) ||
      (book.xu_tags || []).some((tag: string) => tag.includes(keyword)))
    .slice(0, 4)
    .map((book) => book.id);
  const fallback = {
    ids: fallbackIds.length ? fallbackIds : (candidates || []).slice(0, 4).map((book) => book.id),
    reason: "根据关键词与评分，为你挑选了这几本书。",
    source: "fallback",
  };
  try {
    const content = await callLLM([
      {
        role: "system",
        content: "你是图书推荐助手。根据用户关键词，从候选图书中选择最多 4 本，输出 JSON：{\"ids\":[1,2],\"reason\":\"...\"}。",
      },
      {
        role: "user",
        content: `关键词：${keyword}；候选：${JSON.stringify((candidates || []).map((book) => ({ id: book.id, title: book.xu_title, author: book.xu_author, tags: book.xu_tags })))}`,
      },
    ], 200);
    const parsed = parseModelJson(content);
    const validIds = (parsed.ids || [])
      .map(Number)
      .filter((id: number) => (candidates || []).some((book) => Number(book.id) === id))
      .slice(0, 4);
    return ok({
      ids: validIds.length ? validIds : fallback.ids,
      reason: String(parsed.reason || fallback.reason).slice(0, 160),
      source: "ai",
    });
  } catch (error) {
    console.error("AI 荐书失败，使用降级结果：", error);
    return ok(fallback);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS });
  }

  const url = new URL(req.url);
  const marker = "/xu-api";
  const rawPath = url.pathname;
  const cut = rawPath.indexOf(marker);
  const path = (cut >= 0 ? rawPath.slice(cut + marker.length) : rawPath) || "/";
  const method = req.method;

  try {
    if (method === "GET" && path === "/books/list") return await listBooks(url);
    if (method === "GET" && path === "/books/detail") return await detailBook(url, req);
    if (method === "GET" && path === "/books/search") return await searchBooks(url);
    if (method === "GET" && path === "/categories/list") {
      const { data, error } = await admin.from("xu_categories").select("*").order("xu_sort", { ascending: true });
      if (error) throw error;
      return ok({ list: data || [] });
    }
    if (method === "GET" && path === "/news/list") return await listNews(url);
    if (method === "GET" && path === "/reviews/list") return await listBookReviews(url);

    if (method === "POST" && path === "/auth/register") return await register(req);
    if (method === "POST" && path === "/auth/login") return await login(req);
    if (method === "GET" && path === "/auth/me") return await me(req);
    if (method === "PUT" && path === "/user/profile") return await updateProfile(req);

    if (method === "GET" && (path === "/favorites" || path === "/user/favorites")) return await listFavorites(req);
    if (method === "POST" && (path === "/favorites" || path === "/user/favorites")) return await addFavorite(req);
    if (method === "DELETE" && (path === "/favorites" || path === "/user/favorites")) {
      return await removeFavorite(req, url);
    }
    const favoriteMatch = path.match(/^\/favorites\/(\d+)$/);
    if (method === "DELETE" && favoriteMatch) {
      return await removeFavorite(req, url, favoriteMatch[1]);
    }

    if (method === "GET" && path === "/reviews") return await listUserReviews(req);
    if (method === "POST" && path === "/reviews") return await addUserReview(req);
    if (method === "GET" && path === "/user/reviews") return await listUserReviews(req);
    if (method === "POST" && path === "/user/reviews") return await addUserReview(req);
    const reviewMatch = path.match(/^\/reviews\/(\d+)$/);
    if (method === "DELETE" && reviewMatch) {
      return await deleteUserReview(req, url, reviewMatch[1]);
    }

    if (method === "GET" && path === "/admin/stat/overview") {
      const guard = await requireAdmin(req);
      if (guard.error) return guard.error;
      return await stats();
    }

    const adminMatch = path.match(/^\/admin\/(books|categories|reviews|users)(?:\/([^/]+))?$/);
    if (adminMatch) {
      const guard = await requireAdmin(req);
      if (guard.error) return guard.error;
      const resource = adminMatch[1];
      const id = adminMatch[2];
      if (method === "GET" && !id) return await adminList(resource, url);
      if (method === "POST" && !id) return await adminCreate(resource, req);
      if (method === "PUT" && id) return await adminUpdate(resource, id, req, guard.auth!);
      if (method === "DELETE" && id) return await adminDelete(resource, id, guard.auth!);
      return fail(405, "不支持的请求方法");
    }

    if (method === "POST" && path === "/ai/guide") return await aiGuide(req);
    if (method === "POST" && path === "/ai/recommend") return await aiRecommend(req);

    return fail(404, "接口不存在");
  } catch (error) {
    console.error("xu-api 未处理异常：", error);
    return fail(500, "服务器内部错误");
  }
});
