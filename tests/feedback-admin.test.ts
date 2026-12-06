import { describe, expect, test } from "bun:test";
import { feedbackReadPatch, feedbackSearchTerm } from "../src/lib/feedback-admin";

describe("Gestão administrativa de feedbacks", () => {
  test("marcar como lido registra o momento exato da análise", () => {
    const at = new Date("2026-12-05T18:30:00.000Z");
    expect(feedbackReadPatch(true, at)).toEqual({
      lido: true,
      lido_em: "2026-12-05T18:30:00.000Z",
    });
  });

  test("desfazer a leitura remove também a data da análise", () => {
    expect(feedbackReadPatch(false, new Date("2026-12-05T18:30:00.000Z"))).toEqual({
      lido: false,
      lido_em: null,
    });
  });

  test("a busca preserva o e-mail completo e escapa curingas", () => {
    expect(feedbackSearchTerm(" joao@example.com ")).toBe("joao@example.com");
    expect(feedbackSearchTerm("Maria_100%")).toBe("Maria\\_100\\%");
  });
});
