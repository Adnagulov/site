# Postbox: DNS-записи для домена adnagulov.ru

Почтовый сервис: Yandex Cloud Postbox.
Домен: `adnagulov.ru`.
Селектор DKIM: `adnagulov`.
Адрес отправителя: `robot@adnagulov.ru`.

## Что добавить в DNS (reg.ru)

Откройте: **reg.ru → Мои домены → adnagulov.ru → DNS-серверы и управление зоной**.
Добавьте три TXT-записи (TTL 3600). Значения — без кавычек, если панель не требует их сама.

### 1. DKIM

- Тип: `TXT`
- Имя: `adnagulov._domainkey` (полное имя: `adnagulov._domainkey.adnagulov.ru`)
- Значение:

```
v=DKIM1;h=sha256;k=rsa;p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA6QBFxHX0Uk2bnypX/wRBWyMVCRkNB5ZUvWk5LIj7hUAuWN+StPAlpPJtsC6hxC5s6ke31t0eXAdFghpX1HcQmpbi5ThZObreTKozhbC5woTp+2VlrhhN59fRPHpmxKqrbSmAoTztIfADJdHHlV7bIt7G9AlP2BMgJKNMSPKQDKEwnkx9uztgQlPWm4j2uaFaYneud36fuanCMjT2lYEEGEOnAO9Qe/eY4FS38uru5s6lVSNYgMcpAcLYkuZusgagNmOkCbKtOOC1rnlNXeMSBSqDu84uP6ADpF7Ae/r0qJbyDHmxlSvOFuOb6QvjwT7GdN7UMYotZrM1JZuJcrIXuQIDAQAB
```

### 2. SPF

- Тип: `TXT`
- Имя: `@` (корень домена)
- Значение:

```
v=spf1 include:spf.postbox.yandexcloud.net ~all
```

### 3. DMARC

- Тип: `TXT`
- Имя: `_dmarc`
- Значение:

```
v=DMARC1;p=none
```

## Что проверить после добавления

1. Подождать 15–60 минут (DNS иногда обновляется дольше).
2. Написать мне — я проверю статус домена через Postbox API.
3. После статуса `Success` можно отправлять письма. До этого письма будут отклоняться.

## Если SPF уже есть

Не создавайте вторую SPF-запись. Добавьте в существующую (перед `all`):
`include:spf.postbox.yandexcloud.net`.

Сейчас на дату проверки SPF и DMARC у домена не было.

## Статус

На 18.12.2026 DNS-записи внесены, домен подтверждён: Postbox вернул `DkimStatus: SUCCESS`, `VerifiedForSendingStatus: true`. Письма отправляются.
