---
title: "Outline VPN: как работает и почему в России он нестабилен"
description: "Что такое Outline VPN: проект Jigsaw на протоколе Shadowsocks, свой сервер через Outline Manager, ключи ss://. Почему в 2026 году в российских сетях он работает нестабильно и что выбрать вместо."
slug: outline-vpn
date: 2026-12-05T18:40:00Z
topics: [nachinayushim, pk]
keyword: outline vpn
faq:
  - q: "Кто сделал Outline?"
    a: "Проект Jigsaw, подразделение Google. Код открыт."
  - q: "Почему Outline перестал работать?"
    a: "Shadowsocks научились распознавать, поэтому в ряде сетей соединение нестабильно."
---
Outline — проект Jigsaw (подразделение Google) для быстрого создания своего VPN-сервера. Он состоит из Outline Manager для владельца сервера и клиента Outline для пользователей, а работает на протоколе Shadowsocks. Ключи выглядят как ss://... В 2026 году в российских сетях Shadowsocks распознаётся, поэтому Outline часто работает нестабильно.

> **Коротко**
> - Проект Jigsaw, открытый код.
> - Протокол Shadowsocks.
> - Свой сервер через Outline Manager.
> - В России — нестабильно.

## Как устроен

| Часть | Для кого |
|---|---|
| Outline Manager | Владелец сервера: создаёт ключи |
| Outline Client | Пользователь: вставляет ключ |
| Ключ ss:// | Доступ к серверу |

## Почему нестабилен

Shadowsocks без дополнительной маскировки сетевые фильтры научились распознавать. Подробнее — [«Shadowsocks или VLESS»](/shadowsocks-ili-vless/).

## Что вместо

- VLESS Reality через Happ;
- свой сервер с XRay — [«Свой VPN на VPS»](/svoj-vpn-na-vps/);
- Amnezia с протоколами AmneziaWG и XRay — [«Свой сервер Amnezia»](/amnezia-svoj-server/).

Ключи ss:// можно добавить и в Happ.

Выбор редакции — Mamba VPN: современный протокол VLESS Reality, 140+ серверов, одна подписка на всю семью (до 10 устройств). После пробного периода — от 249 ₽ в месяц.

[Проверить Mamba VPN — 3 дня за 10 ₽](https://mamba-res.com/trial)
