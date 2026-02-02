# 임베딩과 검색

**임베딩(Embedding)**은 자연어로 이루어진 문장을 **좌표공간의 벡터**로 변환해 의미를 부여해줄 수 있게 해주는 기술입니다.

부족하지만 열심히 작성해본 설명과 함께 글 시작하겠습니다.

## 벡터와 임베딩

임베딩은 자연어를 단순히 자연어로서 바라보는 것이 아니라, 여러 개의 문장이나 단어에 의미를 부여할 수 있는 수단이 됩니다.

예시를 들어보겠습니다. 저한테 `사과는 맛있다`, `바나나는 달다`라는 문장이 있고 이 두 문장을 어딘가(문서?)에 위치시킨다고 해보겠습니다.
대충 문서를 2차원 공간이라고 하면 우리는 이 문장들을 좌표공간 내 위치시킬 수 있습니다.

- `사과는 맛있다` → `(1, 2)`
- `바나나는 달다` → `(2, 1)`

이렇게 좌표공간에 배치한다면 우리는 이 문장에 대한 좌표를 벡터로 해석할 수도 있습니다. 벡터로 해석한다는 것은 단순한 좌표데이터가 아니라 문장에 의미를 부여할 수 있게 됩니다.

의미를 부여한다는 것은 다양한 해석의 여지가 있지만, 임베딩과 현재 최신 엔지니어링에서의 '의미'는 두 단어(문장)가 얼마나 **유사한가** 입니다.

임베딩과 벡터를 통해 의미를 부여하는 여러 가지 해석 관점에서, 우리는 좌표공간 내 어떤 문장이나 문장이 유사한 것들끼리 모여 있거나, 의미 있는 것들을 찾을 수 있는 것을 우리는 중점적으로 살펴봅니다.

## Euclidean Distance vs Cosine Similarity

임베딩 유사도를 측정하는 방법에는 두 가지가 있습니다 — **유클리드 거리**와 **코사인 유사도** 입니다.

- **유클리드 거리**: 두 문장(벡터) 사이가 얼마나 멀리 떨어져있는지를 판단
- **코사인 유사도**: 두 벡터가 각각 어느 방향을 가리키고 있는지를 판단

두 방법 중 어떤 방법이 더 정밀한 유사도 측정이 가능한지는 임베더를 만들어내는 엔지니어, 회사의 역량에 달려있습니다.
임베더를 만드는 곳에서 문장을 임베딩으로 변환할 때 거리에 따라서 유사한 문장들을 응집시킬것인지, 벡터각에 따라 유사한 문장들을 응집시킬지 결정하고 방법을 제공하곤 합니다.

**OpenAI의 경우** 모든 임베딩 벡터의 길이를 1로 정규화했기 때문에 이론적으로 <u>유클리드 거리와 코사인 유사도는 서로 동등한 유사도 결과</u>를 낸다고 설명합니다.  
실제로 코사인 유사도를 구하는 공식에서 유클리드 거리를 유도할 수 있고, 방법은 코사인 유사도 결과값을 구하는 데 사용했던 두 벡터의 크기의 곱으로 나눠주면 유클리드 거리를 구할 수 있습니다. [위키피디아 설명](https://en.wikipedia.org/wiki/Cosine_similarity#Properties)

그래서 실제 두 문장의 유사도를 분석하기 위해 유클리드 거리 vs 코사인 유사도의 결과는 서로 같다고 합니다.  
다만, 실제 연산함에 있어 코사인 유사도를 계산하는 것이 성능적으로 더 좋으므로 코사인 유사도를 사용하라는 OpenAI 설명이 있습니다.

![](https://velog.velcdn.com/images/jmlim-dev/post/7c052537-adf4-448b-9edf-ef5b23a3b1e2/image.png)

## 검색과 임베딩

이 글에서는 임베딩과 유사도, 곧 **정렬**을 활용해 사용자가 원하는 문서를 찾도록 검색 기능에 임베딩을 적용합니다.

전체 흐름은 다음과 같습니다.

1. 게시판 API 개발 (제목/본문/메타 정보)
2. 레코드 직렬화 → 임베딩 생성 → 테이블 저장
3. 검색 쿼리 임베딩 → `pgvector` 코사인 유사도 정렬

### pgvector

`pgvector`는 `PostgreSQL`에서 임베딩 타입과 연산을 지원하게 해주는 확장입니다. [github](https://github.com/pgvector/pgvector)  
이 글에서는 `PostgreSQL` 대신 `pglite`를 사용하고, ORM은 `mikro-orm`을 적용했습니다.

적용한 기술들을 정리하면 다음과 같습니다.

- `node.js` (v22)
- `nest.js` (v11)
- `pglite` + `pgvector`
- `mikro-orm`
- `zod` (유효성 검사)

## 구현

가볍게 OpenAI 임베딩 테스트를 위한 코드를 작성해봅니다.

#### Service

```ts
// src/embedding/embedding.service.ts
import { Injectable } from '@nestjs/common';
import axios, { AxiosResponse } from 'axios';
import { AppConfigService } from 'src/app-core/services/app-config.service';
import {
  CreateEmbeddingBody,
  CreateEmbeddingResponse,
} from './dtos/create-embedding.dto';

@Injectable()
export class EmbeddingService {
  constructor(private readonly appConfigService: AppConfigService) {}

  async createEmbedding(
    body: CreateEmbeddingBody,
  ): Promise<AxiosResponse<CreateEmbeddingResponse>> {
    const response = await axios.post<CreateEmbeddingResponse>(
      'https://api.openai.com/v1/embeddings',
      body,
      {
        headers: {
          Authorization: `Bearer ${this.appConfigService.env.OPENAI_API_KEY}`,
        },
        validateStatus: () => true,
      },
    );
    return response;
  }
}
```

#### Controller

```ts
// src/embedding/embedding.controller.ts
import { Body, Controller, Post, Res } from '@nestjs/common';
import { ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { FastifyReply } from 'fastify';
import {
  CreateEmbeddingBody,
  CreateEmbeddingResponse,
} from './dtos/create-embedding.dto';
import { EmbeddingService } from './embedding.service';

@Controller('embedding')
export class EmbeddingController {
  constructor(private readonly embeddingService: EmbeddingService) {}

  @Post()
  @ApiOperation({
    summary: 'Create embedding',
  })
  @ApiOkResponse({
    type: CreateEmbeddingResponse,
    ...CreateEmbeddingResponse.schema.meta(),
  })
  async createEmbedding(
    @Body() body: CreateEmbeddingBody,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<CreateEmbeddingResponse> {
    const response = await this.embeddingService.createEmbedding(body);
    res.status(response.status);
    return response.data;
  }
}
```

위 코드는 OpenAI Embeddings API를 그대로 감싼 얇은 래퍼입니다. 이후 게시판 API에서 이 서비스를 호출해 임베딩을 만들고 저장합니다.

### 게시판 모델과 마이그레이션

게시판 모델에는 제목, 본문과 함께 임베딩 벡터를 넣습니다. pgvector의 `vector` 타입을 사용했고, 결과 벡터가 크기 때문에 일반 조회에서는 불러오지 않도록 `lazy` 옵션을 주었습니다.

```ts
// src/board/entities/board.entity.ts
@Property({ type: VectorType, lazy: true })
embedding?: number[];
```

마이그레이션에서는 pgvector 확장을 활성화하고 `embedding` 컬럼을 `vector` 타입으로 생성합니다.

```ts
// src/database/utils/migrations/Migration20260131052549.ts
this.addSql(`create extension if not exists vector;`);
this.addSql(
  `create table "board" ("id" text not null, "title" text not null, "content" text not null, "embedding" vector not null, "created_at" text not null, "updated_at" text not null, constraint "board_pkey" primary key ("id"));`,
);
```

### 게시글 생성/수정 시 임베딩 저장

게시글을 만들거나 수정할 때 본문 전체를 문자열로 직렬화해 임베딩을 생성합니다. 이후 DB에 함께 저장하고, 응답에서는 임베딩 필드를 제거해 내려줍니다.

```ts
// src/board/board.service.ts
const embedding = await this.createEmbedding(JSON.stringify(board));
board.embedding = embedding;
await this.em.flush();
const { embedding: _, ...rest } = board;
return rest;
```

### 검색 API

검색은 `POST /boards/search`로 받습니다. 검색 쿼리를 임베딩으로 변환한 뒤, pgvector의 코사인 거리 연산자 `<=>`로 유사도가 가까운 순서대로 정렬합니다. 값이 작을수록 더 유사합니다.

```ts
// src/board/board.service.ts
const [boards, total] = await this.em
  .createQueryBuilder(Board)
  .orderBy({ [raw('embedding <=> ?', [embeddingVector])]: 'asc' })
  .offset((data.page - 1) * data.size)
  .limit(data.size)
  .getResultAndCount();
```

### 환경 변수

환경 변수는 다음과 같이 사용합니다.

| 변수                          | 설명              | 기본값                   |
| ----------------------------- | ----------------- | ------------------------ |
| `DB_NAME`                     | 데이터베이스 이름 | -                        |
| `OPENAI_API_KEY`              | OpenAI API 키     | -                        |
| `OPENAI_EMBEDDING_MODEL`      | 임베딩 모델       | `text-embedding-3-small` |
| `OPENAI_EMBEDDING_DIMENSIONS` | 임베딩 차원       | `1536`                   |

## 실제 수행 결과

### 게시글 생성

먼저 다음 세 개의 게시글을 만들어 보겠습니다.

1. **사과**
   - title: 사과
   - content: 사과는 맛있다.
2. **바나나**
   - title: 바나나
   - content: 바나나는 달다.
3. **돌고래**
   - title: 돌고래
   - content: 돌고래는 똑똑하다.

그리고 `POST /boards` API를 통해 세 개의 게시글을 생성합니다.

```http
POST /boards
Content-Type: application/json

{
  "title": "사과",
  "content": "사과는 맛있다."
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "title": "사과",
  "content": "사과는 맛있다.",
  "createdAt": "2026-02-02T11:36:33.225Z",
  "updatedAt": "2026-02-02T11:36:33.225Z",
  "id": "019c1e23-dec9-72c5-a73c-21ed162c4fc1"
}
```

응답에 임베딩을 제외시켜 두었기 때문에 임베딩은 보이지는 않지만, 실제 DB에는 저장이 되어 있는 상태입니다.
나머지 두 개의 게시글도 같이 생성해 줍니다.

### 단순 조회

단순 조회 API `GET /boards`를 통해 세 개의 게시글을 조회해서 결과를 확인해 봅니다.

```http
GET /boards
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "total": 3,
  "boards": [
    {
      "id": "019c1e25-f47c-748e-a127-00e20a84c363",
      "title": "돌고래",
      "content": "돌고래는 똑똑하다.",
      "createdAt": "2026-02-02T11:38:49.851Z",
      "updatedAt": "2026-02-02T11:38:49.851Z"
    },
    {
      "id": "019c1e25-ce55-7757-9698-69defad8cf6f",
      "title": "바나나",
      "content": "바나나는 달다",
      "createdAt": "2026-02-02T11:38:40.085Z",
      "updatedAt": "2026-02-02T11:38:40.085Z"
    },
    {
      "id": "019c1e23-dec9-72c5-a73c-21ed162c4fc1",
      "title": "사과",
      "content": "사과는 맛있다.",
      "createdAt": "2026-02-02T11:36:33.225Z",
      "updatedAt": "2026-02-02T11:36:33.225Z"
    }
  ]
}
```

일반 list API도 구현해 놓은 바 잘 동작하고 있습니다.

### 검색 테스트

이제 Search API - `POST /boards/search`를 통해 검색을 해봅니다.

먼저 **사과**를 쿼리로 넣어보겠습니다.

```http
POST /boards/search
Content-Type: application/json

{
  "query": "사과"
}
```

그 결과는 다음과 같은 응답을 받았습니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "total": 3,
  "boards": [
    {
      "title": "사과",
      "content": "사과는 맛있다.",
      "createdAt": "2026-02-02T11:36:33.225Z",
      "updatedAt": "2026-02-02T11:36:33.225Z",
      "id": "019c1e23-dec9-72c5-a73c-21ed162c4fc1"
    },
    {
      "title": "돌고래",
      "content": "돌고래는 똑똑하다.",
      "createdAt": "2026-02-02T11:38:49.851Z",
      "updatedAt": "2026-02-02T11:38:49.851Z",
      "id": "019c1e25-f47c-748e-a127-00e20a84c363"
    },
    {
      "title": "바나나",
      "content": "바나나는 달다",
      "createdAt": "2026-02-02T11:38:40.085Z",
      "updatedAt": "2026-02-02T11:38:40.085Z",
      "id": "019c1e25-ce55-7757-9698-69defad8cf6f"
    }
  ]
}
```

사과라는 게시글이 가장 먼저 조회됩니다.

이번엔 사과의 id를 input으로 넣어보겠습니다.

```http
POST /boards/search
Content-Type: application/json

{
  "query": "019c1e23-dec9-72c5-a73c-21ed162c4fc1"
}
```

결과가 흥미롭습니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "total": 3,
  "boards": [
    {
      "title": "사과",
      "content": "사과는 맛있다.",
      "createdAt": "2026-02-02T11:36:33.225Z",
      "updatedAt": "2026-02-02T11:36:33.225Z",
      "id": "019c1e23-dec9-72c5-a73c-21ed162c4fc1"
    },
    {
      "title": "바나나",
      "content": "바나나는 달다",
      "createdAt": "2026-02-02T11:38:40.085Z",
      "updatedAt": "2026-02-02T11:38:40.085Z",
      "id": "019c1e25-ce55-7757-9698-69defad8cf6f"
    },
    {
      "title": "돌고래",
      "content": "돌고래는 똑똑하다.",
      "createdAt": "2026-02-02T11:38:49.851Z",
      "updatedAt": "2026-02-02T11:38:49.851Z",
      "id": "019c1e25-f47c-748e-a127-00e20a84c363"
    }
  ]
}
```

사과라는 게시글이 가장 먼저 조회되고, 그다음 바나나 - 돌고래 게시글이 조회됩니다.
맨 처음 게시글을 생성할 때 사과 - 바나나 - 돌고래 순으로 게시글을 생성했습니다.
그리고 PK는 uuid v7으로 지정하게 구현했더니 그 결과 OpenAI 임베더는 사과.id에 대해 돌고래.id보다는 바나나.id가 좀 더 유사한 결과가 계산되도록 임베딩을 생성했습니다.

이번엔 게시글에 없는 키워드를 던져보겠습니다.

```http
POST /boards/search
Content-Type: application/json

{
  "query": "원숭이"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "total": 3,
  "boards": [
    {
      "title": "바나나",
      "content": "바나나는 달다",
      "createdAt": "2026-02-02T11:38:40.085Z",
      "updatedAt": "2026-02-02T11:38:40.085Z",
      "id": "019c1e25-ce55-7757-9698-69defad8cf6f"
    },
    {
      "title": "돌고래",
      "content": "돌고래는 똑똑하다.",
      "createdAt": "2026-02-02T11:38:49.851Z",
      "updatedAt": "2026-02-02T11:38:49.851Z",
      "id": "019c1e25-f47c-748e-a127-00e20a84c363"
    },
    {
      "title": "사과",
      "content": "사과는 맛있다.",
      "createdAt": "2026-02-02T11:36:33.225Z",
      "updatedAt": "2026-02-02T11:36:33.225Z",
      "id": "019c1e23-dec9-72c5-a73c-21ed162c4fc1"
    }
  ]
}
```

결과가 재미있지 않나요? '원숭이'라는 검색어에 대해 임베더는 '바나나'와 좀 더 가까운 유사도를 가지고 그다음은 '돌고래'가 됩니다.  
보통 사람들이 관념적으로 가지고 있는 '원숭이' - '바나나' 라는 암시적인 의미를 임베더는 알고 있는 것 같은 결과를 확인할 수 있습니다.  
그리고 자연스럽게 '사과', 돌고래'보다는 원숭이는 동물이기 때문에 그다음 '돌고래'를 배치한 것으로 보입니다.

테스트 수가 적고, 완벽하지는 않지만 몇 개의 샘플과 간단한 테스트만으로도 임베딩의 강력함과 Semantic search가 무엇인지 직관적으로 알 수 있는 경험이 되었습니다.

## 해결과제

훌륭한 기술임에는 여지가 없지만 역시나 몇 가지 해결해야 할 과제를 안고 있고 이를 헤쳐 나가야만 합니다.

### 사이즈 제한

임베딩 API는 입력 토큰에 제한이 있습니다. 긴 문서는 그대로 넣기 어렵기 때문에 문서를 적절한 크기로 쪼개는 전략이 필요합니다. 대표적으로 다음 방법이 있습니다.

- 문단/문장 단위로 분리한 뒤 각각 임베딩 저장
- 슬라이딩 윈도우로 겹치는 구간을 두고 분리
- 요약본을 만들어 요약 임베딩을 함께 저장 (LLM/생성형 모델과 함께 사용)

여기서 크기가 큰 데이터는 본문 테이블과 별도로 **embedding 테이블**에 청크 단위로 분리 저장하고, 검색 결과는 청크를 기준으로 반환합니다.
이때 **같은 문서가 중복 노출되지 않도록** 쿼리에서 문서 ID 기준으로 `distinct`/`group by`를 사용하거나, 상위 랭킹 청크만 대표로 선택하는 로직을 추가하는 것이 안전합니다.

### 비용

OpenAI 가격표 기준 `text-embedding-3-small`은 **입력 1M 토큰당 $0.02**(Batch는 $0.01)입니다.
여기서는 **요청마다 최대 입력(8,191 tokens)**을 사용한다고 가정합니다.

- **요청 1회당 비용**: `8,191 / 1,000,000 * 0.02 ≈ $0.00016382`
- **1,000회 요청 비용**: 약 **$0.164**

요청 수 한도는 계정 티어의 **TPM(토큰/분)**과 **RPM(요청/분)** 중 더 낮은 값에 의해 결정됩니다.
최대 입력 8,191 토큰 기준으로 계산하면 다음과 같습니다.

- **Tier 1~2 (TPM 1,000,000)**: 약 **122 req/min ≈ 2.0 req/sec**
- **Tier 3~4 (TPM 5,000,000)**: 약 **610 req/min ≈ 10.2 req/sec**
- **Tier 5 (TPM 10,000,000)**: 약 **1,220 req/min ≈ 20.3 req/sec**

### 업데이트에 취약

문서 내용이 자주 바뀌는 경우 임베딩을 계속 다시 만들어야 하기 때문에 효율성이 떨어지고 비용이 과다 청구되는 문제가 일부 발생할 수 있습니다.

### 대체제

OpenAI API 대신 로컬/오픈소스 임베딩 모델을 활용할 수도 있습니다. 예를 들어 BGE, E5, GTE 계열 모델을 `Ollama`나 `transformers`로 실행하고, API 형태로 붙이는 방식입니다.
또한 **하이브리드 검색**(BM25 + 벡터 검색)으로 정확도를 올리거나, 재랭킹 모델을 추가해 품질을 높이는 것도 좋은 선택지입니다.

## 마무리

이 글에서는 pgvector 기반의 간단한 임베딩 검색 API를 구현해보았습니다. 실제 서비스에 적용하려면 청크 설계, 비용 절감, 품질 개선을 위한 하이브리드 전략까지 함께 고려해야 합니다.

기존 전통적인 솔루션도 고려해볼 수 있습니다.

- `Elasticsearch` / `OpenSearch`
- `MeiliSearch`
- `Qdrant`
- `Azure AI Search` (구 `Cognitive Search`)

이런 서비스들은 내부적으로 개발자가 직접 복잡한 구현부를 구현하지 않게 해주며, 임베딩뿐만 아니라 고급 검색 기능을 제공하고 있습니다.

만약 이 글을 읽고 계신 여러분이 검색 기능이 필요하다면 임베딩과 Semantic Search에 대해 꼭 알아보시는 것을 추천드리면서 마치겠습니다. 감사합니다.
