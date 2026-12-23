/* ============================================================
 * 斑马英语 · 云同步配置（Supabase）
 *
 * 1. 在 Supabase 新建项目，把 supabase/setup.sql 在 SQL Editor 里运行一次。
 * 2. 在 Project Settings -> API 里找到 Project URL 和 anon / public key。
 * 3. 把下面两项替换成你的值。留空则不使用云同步（纯本地）。
 *
 * 说明：publishable key 是设计上可公开的客户端 key；进度数据的访问由
 *      登录令牌 + 数据库里按 auth.uid() 定位的两个 RPC 函数控制，用户之间完全隔离。
 * ============================================================ */
window.ZEBRA_SUPABASE_URL = 'https://pdgdajwktdxmcjdqfbsc.supabase.co';
window.ZEBRA_SUPABASE_KEY = 'sb_publishable_IqqujWt_dsiT1JqhluuNKA_PSbkDLAC';
