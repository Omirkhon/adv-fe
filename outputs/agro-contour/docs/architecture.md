# Архитектура АгроКонтура

```mermaid
flowchart TD
    Main[main.jsx: composition root] --> API[createMockApi: data adapter]
    Main --> Provider[StoreProvider: Context + reducer]
    API --> Provider
    Provider --> App[App: navigation and shell]
    App --> Dashboard[Dashboard: analytics container]
    App --> Projects[Projects: measure planning]
    App --> Account[Account: profile and settings]
    Dashboard --> Domain[domain: assessRisk / summarize]
    Dashboard --> Metric[Metric: presentation component]
    Dashboard --> Map[SVG polygons and registry]
    Projects --> Dispatch[dispatch: immutable actions]
    Account --> Dispatch
    Dashboard --> Dispatch
    Dispatch --> Provider
```

## Контракты и ответственность

`getFields({ signal?, fail? }) → Promise<Field[]>`: асинхронный mock API с задержкой, отказом и отменой. Каждый ответ содержит независимую копию данных. `fail` служит исключительно демонстрации ошибок и не является реальным сетевым параметром.

`Field`: id, name, area в га, wind в м/с, sand и vegetation в процентах, slope в градусах, points в локальных координатах SVG. Данные статические и доверенные; при замене API потребуется валидация полного DTO на границе.

`assessRisk(field, protection) → {score, level}`: проверяет числовые факторы и диапазоны, рассчитывает учебный индекс. `summarize(fields, protection)` агрегирует площадь и взвешенный индекс. Площадь и геометрию даёт доверенный mock, они не проверяются предметной функцией.

Store хранит исходные данные, lifecycle загрузки, выбранный id, сценарий, проекты и профиль. Производные показатели не сохраняются, чтобы избежать рассинхронизации. reducer не выполняет I/O, формирование id происходит в обработчике формы. Компоненты общаются через действия и общую модель состояния.

Первоначальный запрос отменяется AbortController при размонтировании. UI не разрешает новую симуляцию, пока предыдущая загружается. Для реальных параллельных запросов понадобятся request id или библиотека управления серверным состоянием.

## Решения и ограничения

Context выбран из-за небольшого объёма состояния. Любое обновление контекста вызывает рендер его потребителей: при росте следует разделить контексты по features либо перейти на Redux Toolkit с селекторами. SVG подходит для шести учебных полигонов; для тысяч геометрий нужен специализированный картографический движок и пространственный индекс. Dashboard объединяет связанные представления для небольшого сценария; по мере роста карту и реестр следует выделить в презентационные компоненты.

Альтернатива — слой `components/services/hooks` без feature-группировки. Он прост в начале, но изменения одной функции расползаются по нескольким каталогам. Feature-based структура собирает функциональную ответственность вместе. Redux Toolkit даёт инструменты отладки и селекторы, но здесь увеличил бы объём кода без пропорциональной выгоды.
