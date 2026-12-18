---
title: "Xray: движок, на котором работают Happ, v2rayNG и другие клиенты"
description: "Что такое Xray простыми словами: ядро с открытым кодом, которое поддерживает VLESS, Reality, xHTTP и другие протоколы. Чем Xray отличается от V2Ray и какие клиенты на нём построены."
slug: xray
date: 2026-12-10T15:35:00Z
topics: [nachinayushim, happ]
keyword: xray vpn
faq:
  - q: "Что такое Xray?"
    a: "Сетевое ядро с открытым кодом, которое реализует протоколы VLESS, VMess, Trojan, Shadowsocks и технологию Reality."
  - q: "Xray и V2Ray — одно и то же?"
    a: "Xray вырос из V2Ray и добавил новые возможности, например Reality и xHTTP."
---
Xray — сетевое ядро с открытым кодом, которое делает основную работу внутри многих VPN-клиентов. Оно реализует протоколы VLESS, VMess, Trojan и Shadowsocks, а также технологию Reality и транспорт xHTTP. Xray вырос из проекта V2Ray. Клиенты вроде Happ и v2rayNG дают удобный интерфейс, а под капотом соединение строит именно Xray.

> **Коротко**
> - Ядро, а не приложение.
> - Открытый код.
> - VLESS, Reality, xHTTP.
> - Вырос из V2Ray.

## Ядро и клиент

| | Xray | Клиент (Happ, v2rayNG) |
|---|---|---|
| Что это | Движок | Приложение |
| Интерфейс | Нет, конфиг-файлы | Кнопки и списки |
| Кому | Разработчикам и админам | Всем |

## Xray и V2Ray

Xray начинался как ответвление V2Ray и добавил XTLS, Reality и xHTTP. Поэтому для современных ключей нужен клиент с ядром Xray.

## Где пригодится

- клиенты: [«Happ или v2rayNG»](/happ-ili-v2rayng/);
- протоколы: [«VLESS Reality»](/vless-reality/), [«xHTTP и gRPC»](/xhttp-i-grpc/);
- свой сервер: [«Свой VPN на VPS»](/svoj-vpn-na-vps/).

Mamba VPN — наш выбор: подписка в Telegram-боте @mamba_vpn_bot, подключение через бесплатный Happ, VLESS (REALITY, xHTTP, gRPC), 140+ серверов в 20+ странах.

[Попробовать Mamba VPN — 3 дня за 10 ₽](https://mamba-res.com/trial)
