// Checks that need no browser: server-rendered markup, message files and response headers.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MySignupScreen } from "@/components/my-signup-screen";
import { SignupScreen } from "@/components/signup-screen";
import en from "../messages/en.json";
import sl from "../messages/sl.json";
import nextConfig from "../next.config";

let pathname = "/sl";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

beforeEach(() => {
  pathname = "/sl";
});

const escape = (text: string) => renderToStaticMarkup(createElement("p", null, text)).slice(3, -4);

const flatten = (messages: Record<string, Record<string, string>>) =>
  Object.fromEntries(
    Object.entries(messages).flatMap(([group, entries]) =>
      Object.entries(entries).map(([key, value]) => [`${group}.${key}`, value]),
    ),
  );

describe("F1.6: messages", () => {
  it("has the same non-empty keys in both languages", () => {
    expect(Object.keys(flatten(en)).sort()).toEqual(Object.keys(flatten(sl)).sort());
    for (const value of [...Object.values(flatten(sl)), ...Object.values(flatten(en))]) {
      expect(value.trim()).not.toBe("");
    }
  });

  it("translates every text except the language names", () => {
    const other = flatten(en);
    const same = Object.entries(flatten(sl)).filter(([key, value]) => other[key] === value);
    expect(same.map(([key]) => key)).toEqual(["common.slovenian", "common.english"]);
  });
});

describe("F1.1 and F1.6: signup form markup", () => {
  it.each([
    ["sl", sl],
    ["en", en],
  ])("shows the whole notice and the labelled field in %s", (locale, messages) => {
    pathname = `/${locale}`;
    const html = renderToStaticMarkup(createElement(SignupScreen));
    const { title, intro, emailLabel, noticePurpose, noticeData, noticeDeletion, submit } = messages.signup;
    for (const text of [title, intro, emailLabel, noticePurpose, noticeData, noticeDeletion, submit]) {
      expect(html).toContain(escape(text));
    }
    expect(html).toMatch(/<label[^>]*for="email"/);
    expect(html).toMatch(/<input[^>]*id="email"/);
    expect(html).not.toContain(`aria-invalid="`);
  });
});

describe("personal page before the browser reads the link", () => {
  it("renders only the loading state, in the language of the path", () => {
    pathname = "/en/my-signup";
    const html = renderToStaticMarkup(createElement(MySignupScreen));
    expect(html).toContain(escape(en.view.loading));
    expect(html).not.toContain(escape(en.view.delete));
    expect(html).not.toContain(escape(en.notFound.title));
  });
});

describe("response headers (ADR 0002)", () => {
  it("protects the pages that show a link or personal data, and disables request logging", async () => {
    const rules = (await nextConfig.headers?.()) ?? [];
    const headersFor = (source: string) =>
      Object.fromEntries(rules.find((rule) => rule.source === source)?.headers.map((h) => [h.key, h.value]) ?? []);
    const common = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY" };

    expect(headersFor("/:locale(sl|en)")).toEqual(common);
    expect(headersFor("/:locale(sl|en)/my-signup")).toEqual({ ...common, "X-Robots-Tag": "noindex" });
    expect(nextConfig.logging).toBe(false);
  });
});
