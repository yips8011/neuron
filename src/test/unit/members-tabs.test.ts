import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { withNuqsTestingAdapter } from "nuqs/adapters/testing";
import { expect, it, vi } from "vitest";
import MembersPage from "@/app/(authorized)/members/page";

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }));
vi.mock("@/components/ui/sidebar", () => ({ SidebarTrigger: () => null }));
vi.mock("@/providers/client-auth-provider", () => ({
  useAuth: () => ({ user: { role: "admin" } }),
}));
vi.mock("@/trpc/client", () => ({
  clientApi: {
    useUtils: () => ({}),
    term: { all: { useQuery: () => ({}) } },
    user: {
      list: { useInfiniteQuery: () => ({}) },
      verificationCount: { useQuery: () => ({ data: 0 }) },
    },
  },
}));

it.each([
  ["volunteers", 0],
  ["users", 1],
  ["verification", 2],
] as const)(
  "keeps all Members panels mounted with only %s active",
  (active, selected) => {
    const Adapter = withNuqsTestingAdapter({ searchParams: { active } });
    const html = renderToStaticMarkup(
      createElement(Adapter, null, createElement(MembersPage)),
    );
    const panels = html.match(/<[^>]*\srole="tabpanel"[^>]*>/g) ?? [];
    expect(panels).toHaveLength(3);
    panels.forEach((panel, index) => {
      expect(panel).toMatch(/\sid="[^"]+"/);
      expect(panel).toContain(
        index === selected ? 'tabindex="0"' : 'tabindex="-1"',
      );
      expect(panel.includes(' hidden=""')).toBe(index !== selected);
    });
  },
);
