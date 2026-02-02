# Embedding Search API

pgvector를 활용해 임베딩 기반 의미 검색을 제공하는 NestJS API입니다.
OpenAI Embeddings API를 감싼 프록시 엔드포인트도 함께 제공합니다.  
관련 블로그 글은 [여기](https://velog.io/@jmlim-dev/Embedding%EA%B3%BC-%EA%B2%80%EC%83%89)에 있습니다.

## 주요 기능

- 게시판 CRUD 시 임베딩 자동 생성 및 저장
- 임베딩 유사도 기반 의미 검색
- OpenAI Embeddings API 프록시
- Zod 유효성 검사, Swagger 문서화

## 처리 흐름

1. 게시글 생성/수정 요청 수신
2. 본문을 직렬화해 임베딩 생성
3. 임베딩 벡터를 DB에 함께 저장
4. 검색 요청 시 쿼리를 임베딩으로 변환
5. pgvector 유사도 연산으로 정렬해 결과 반환

## 기술 스택

- NestJS with Fastify adapter
- MikroORM + PGlite + pgvector
- OpenAI Embeddings API
- Zod, Swagger, Pino

## 시작하기

### 요구 사항

- Node.js 22
- pnpm

### 설치

```bash
pnpm install
```

### 환경 변수

`.env` 파일을 생성합니다:

```bash
DB_NAME=embedding-search # 없으면 기본으로 'embedding-search' 사용
OPENAI_API_KEY=your_openai_api_key
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_EMBEDDING_DIMENSIONS=1536
```

- `DB_NAME`은 명시하고 싶을 경우 작성하며, 기본 이름은 'embedding-search'로 생성됩니다.
- `OPENAI_EMBEDDING_MODEL` 기본값은 `text-embedding-3-small`입니다.
- `OPENAI_EMBEDDING_DIMENSIONS` 기본값은 `1536`입니다.

### 실행

```bash
pnpm start:dev
```

Swagger UI: `http://localhost:3000/docs`

응답 지연 시간을 포함하려면 헤더를 추가하세요:

```
x-response-latency: true
```

## API

### Embedding

- `POST /embeddings`
  - Body: `input`, `model`, 선택 `dimensions`, `encoding_format`, `user`
  - Response: OpenAI embeddings 응답 형식

### Boards

- `POST /boards`
  - Body: `title`, `content`
- `GET /boards`
  - Query: `page`, `size`, `sort`, `order`, `ids`, `title`, `title$eq`,
    `title$like`, `content`, `createdAt$gte`, `createdAt$lte`,
    `updatedAt$gte`, `updatedAt$lte`
- `GET /boards/:boardId`
- `PATCH /boards/:boardId`
  - Body: `title?`, `content?`
- `DELETE /boards/:boardId`
- `POST /boards/search`
  - Body: `query`, `page`, `size`

## 참고

- 앱 시작 시 DB 마이그레이션이 자동 실행됩니다.
- 임베딩 벡터는 DB에 저장되지만 응답에는 포함되지 않습니다.
