import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase database helpers — all user activity is stored here.
 * Mirrors the original db.py. Run supabase_setup.sql to create the tables:
 *   user_activity  – one row per event (resume_analyzed, job_searched, email_generated, skill_analyzed)
 *   resume_scores  – history of ATS scores per user
 *
 * Every function takes the request-scoped supabase server client + the
 * current user's id, since there's no global session object like
 * Streamlit's st.session_state on the server.
 */

export async function logActivity(
  sb: SupabaseClient,
  userId: string,
  activityType: string,
  metadata: Record<string, unknown> = {}
) {
  try {
    await sb.from("user_activity").insert({
      user_id: userId,
      activity_type: activityType,
      metadata,
      created_at: new Date().toISOString(),
    });
  } catch {
    // never fail the request because logging failed
  }
}

export async function logResumeScore(
  sb: SupabaseClient,
  userId: string,
  score: number,
  jobTitle = "",
  improvedScore?: number
) {
  try {
    await sb.from("resume_scores").insert({
      user_id: userId,
      score,
      improved_score: improvedScore ?? null,
      job_title: jobTitle,
      created_at: new Date().toISOString(),
    });
    await logActivity(sb, userId, "resume_analyzed", { score, job_title: jobTitle });
  } catch {}
}

export async function logJobSearch(
  sb: SupabaseClient,
  userId: string,
  jobTitle: string,
  location: string,
  jobsFound: number
) {
  await logActivity(sb, userId, "job_searched", { job_title: jobTitle, location, jobs_found: jobsFound });
}

export async function logEmailGenerated(sb: SupabaseClient, userId: string, emailType: string, company = "") {
  await logActivity(sb, userId, "email_generated", { email_type: emailType, company });
}

export async function logSkillAnalyzed(sb: SupabaseClient, userId: string, role: string, matchScore: number) {
  await logActivity(sb, userId, "skill_analyzed", { role, match_score: matchScore });
}

export async function getUserStats(sb: SupabaseClient, userId: string) {
  const counts = { resume_analyzed: 0, job_searched: 0, email_generated: 0, skill_analyzed: 0 };
  try {
    const { data } = await sb.from("user_activity").select("activity_type").eq("user_id", userId);
    for (const row of data ?? []) {
      const t = row.activity_type as keyof typeof counts;
      if (t in counts) counts[t] += 1;
    }
  } catch {}
  return counts;
}

export async function getResumeScoreHistory(sb: SupabaseClient, userId: string) {
  try {
    const { data } = await sb
      .from("resume_scores")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getRecentActivity(sb: SupabaseClient, userId: string, limit = 10) {
  try {
    const { data } = await sb
      .from("user_activity")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getLatestResumeScore(sb: SupabaseClient, userId: string) {
  const history = await getResumeScoreHistory(sb, userId);
  return history[0]?.score ?? null;
}
