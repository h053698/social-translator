import type { PlatformAdapter, Target } from "./types";

export const redditAdapter: PlatformAdapter = {
  id: "reddit",

  matches(url) {
    return url.hostname === "www.reddit.com" || url.hostname === "reddit.com";
  },

  observeRoot() {
    return document.querySelector("main") ?? document.body;
  },

  findTargets(root) {
    const targets: Target[] = [];

    // The toggle shares the title slot. Skip it when rescanning the same post.
    for (const post of root.querySelectorAll<HTMLElement>("shreddit-post")) {
      const title = post.querySelector<HTMLElement>(':scope > [slot="title"]:not(button)');
      const text = post.querySelector<HTMLElement>(':scope > [slot="text-body"]:not(button)');
      const body = text?.querySelector<HTMLElement>(".md") ?? text;
      for (const part of [title, body]) {
        if (!part) continue;
        targets.push({
          kind: "post",
          container: part,
          body: part,
          toggleable: true,
          toggleGroup: post,
          toggleAnchor: title ?? part,
        });
      }
    }

    // Replies nest inside their parent comment. Only walk each comment's own prose.
    for (const comment of root.querySelectorAll<HTMLElement>('shreddit-comment > [slot="comment"]')) {
      const body = comment.querySelector<HTMLElement>(".md") ?? comment;
      targets.push({ kind: "post", container: comment, body, toggleable: true, toggleGroup: comment });
    }

    return targets;
  },
};
