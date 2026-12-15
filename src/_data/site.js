// Настройки сайта. Хост и вид размещения можно переопределить переменными
// окружения в Vercel: SITE_HOST (например vpn-zhurnal.com) и SITE_WHERE (vc или dm).
const host = process.env.SITE_HOST || "vpn-zhurnal.vercel.app";
export default {
  name: "VPN Журнал",
  logo: "впн·журнал",
  tagline: "VPN, Happ и Telegram-боты простыми словами",
  host,
  url: `https://${host}`,
  campaign: "vpn-zhurnal",   // utm_campaign = имя проекта на Vercel
  code: "zhurnal",           // код сайта в метке sat_<код>_<где>_<страница>
  where: process.env.SITE_WHERE || "vc",
  lang: "ru",
  partner: {
    name: "Mamba VPN",
    bot: "@mamba_vpn_bot",
    support: "@mambavpnsupport",
    trialText: "3 дня за 10 ₽",
    price: "249 ₽ в месяц",
  },
};
