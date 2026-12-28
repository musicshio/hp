// next.config.js の experimental.viewTransition で使えるようになる React の実験的 API（ViewTransition など）の型
/// <reference types="react/experimental" />

export {};

declare module "react" {
  export { ViewTransition as unstable_ViewTransition } from "react";
}
