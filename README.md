<p align="center">
    <img src="https://avatars.githubusercontent.com/u/64945568?s=400&u=7cdf49e04c0294375b1f46993c8401599b53e72f&v=4" style="height: 80px;"/>
</p>

<h1 align="center">vincent</h1>

<p align="center">My personal website.</p>

<br>

# Visit

- https://vince-me.netlify.app/
- https://vincentthegamer.dpdns.org/

# Router Mode

## Web History + SSG (Default)

```typescript
export const createApp = ViteSSG(
  App,
  {
    routes,
  },
  ({ router, app, isClient }) => {
    ....
  },
)
```

then

```shell
bun run build
```

## Web Hash History + SPA

```typescript
export const createApp = ViteSSG(
  App,
  {
    routes,
    history: createWebHashHistory()
  },
  ({ router, app, isClient }) => {
    ....
  },
)
```

then

```shell
bun run spa-build
```

# License

Code is licensed under [MIT](./LICENSE).

Words and images are licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).

[CC BY-NC-SA 4.0 License](./CC-BY-NC-SA-4.0.txt)
