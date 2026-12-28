# @gravity-ui/blog-constructor &middot; [![npm package](https://img.shields.io/npm/v/@gravity-ui/blog-constructor)](https://www.npmjs.com/package/@gravity-ui/blog-constructor) [![CI](https://img.shields.io/github/actions/workflow/status/gravity-ui/blog-constructor/ci.yml?branch=main&label=CI)](https://github.com/gravity-ui/blog-constructor/actions/workflows/ci.yml?query=branch:main) [![CI](https://img.shields.io/github/actions/workflow/status/gravity-ui/blog-constructor/release.yml?branch=main&label=Release)](https://github.com/gravity-ui/blog-constructor/actions/workflows/release.yml?query=branch:main) [![storybook](https://img.shields.io/badge/Storybook-deployed-ff4685)](https://preview.gravity-ui.com/blog-constructor/)

## Установка

Требуются Node.js 24+, npm 11.5.1+, React 18 или 19, UIKit 8, Page Constructor 9 и Diplodoc Transform 5. См. [руководство по миграции](./MIGRATION.md).

```shell
npm install @gravity-ui/blog-constructor
```

## `Blog-constructor`

`Blog-constructor` — это библиотека, основанная на [`page-constructor`](https://github.com/gravity-ui/page-constructor) и предназначенная для создания веб-страниц в формате блога. `Blog-constructor` использует свойство [`custom`](https://github.com/gravity-ui/page-constructor#custom-blocks) библиотеки `page-constructor` для добавления необходимых компонентов блога.

### Документация (см. [Storybook](https://preview.gravity-ui.com/blog-constructor/))

### Начало работы

`Blog-constructor` включает как клиентские, так и серверные компоненты для импорта. Страница блога импортируется в виде React-компонента. Для корректной работы ее необходимо обернуть в `BlogConstructorProvider`:

```jsx
import {Provider} from '@gravity-ui/uikit';
import {BlogPage, BlogConstructorProvider} from '@gravity-ui/blog-constructor';

// Main blog page
<Provider>
  <BlogConstructorProvider {...providerProps}>
    <BlogPage
      content={content}
      posts={posts}
      filters={filters}
      getPosts={handleGetPosts}
      settings={settings}
    />
  </BlogConstructorProvider>
</Provider>

---

import {Provider} from '@gravity-ui/uikit';
import {BlogPostPage, BlogConstructorProvider} from '@gravity-ui/blog-constructor';

// Post page
<Provider>
  <BlogConstructorProvider {...providerProps}>
    <BlogPostPage
      content={content}
      post={post}
      suggestedPosts={suggestedPosts}
      settings={settings}
      shareOptions={shareOptions}
    />
  </BlogConstructorProvider>
</Provider>

```

Подробнее см. в [документации о `providerProps`](./src/constructor/README.md).

Кроме того, `blog-constructor` содержит серверные компоненты для преобразования данных.

```jsx
import {
  transformPost,
  sanitizeMeta,
  createReadableContent,
  transformPageContent,
} from '@gravity-ui/blog-constructor/server';
```

Библиотека `blog-constructor` основана на `UIKit` и работает с ее экземпляром `i18n`. Для настройки интернационализации используйте `configure` из `UIKit`:

```typescript
import {configure} from '@gravity-ui/uikit';

configure({
  lang: 'ru',
});
```

## Сбор изображений блога для предзагрузки

При сборе изображений из итогового контента страницы передайте `imagesPaths` в Page Constructor. Эти правила сохраняют исходные URL из поля `image` в блоках `blog-feed-block` и `blog-author-block`. Для остальных блоков действуют стандартные правила Page Constructor.

```ts
import {imagesPaths} from '@gravity-ui/blog-constructor/server';
import {collectImages} from '@gravity-ui/page-constructor/server';

const images = collectImages(content, {
  limit: 3,
  customPaths: imagesPaths,
});
```

## Разработка

```bash
npm ci
npm run dev
```
