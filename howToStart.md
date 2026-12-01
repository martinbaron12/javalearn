# How to start

## Všetko naraz (skript)

```bash
./start.sh          # DB + BE + FE
./start.sh --api    # navyše pregeneruje API
./stop.sh           # zastaví FE + BE + DB
./stop.sh --keep-db # zastaví len FE + BE
```

Alebo ručne po krokoch:

## 1. Databáza (DB)

```bash
docker compose up -d db
```

## 2. Backend (BE)

```bash
./mvnw spring-boot:run
```

## 3. Frontend (FE)

```bash
cd frontend
npm install
npm run dev
```

### Generovanie API

```bash
npm run generate:api
```

## Adminer (prehliadanie DB v prehliadači)

```bash
docker compose up -d adminer
```

Otvor http://localhost:8081 a prihlás sa:

| Pole     | Hodnota                |
|----------|------------------------|
| System   | PostgreSQL             |
| Server   | `host.docker.internal` |
| Username | `martin`               |
| Password | `securepassword`       |
| Database | `javalearn-db`         |

> `localhost` ako Server nefunguje – Adminer beží vo vlastnom kontajneri.
> SQL píšeš cez **SQL command** v ľavom menu.

Zastavenie: `docker compose stop adminer`

### Alternatíva: psql v termináli

```bash
docker exec -it javalearn-container psql -U martin -d javalearn-db
```

(`\dt` = tabuľky, `\d users` = štruktúra, `\q` = koniec)

## Swagger

http://localhost:8080/swagger-ui.html

## Obsadený port

```bash
lsof -i :8080   # prípadne :5432
```
