import { ImageResponse } from "next/og";
import { z } from "zod";

const sizeSchema = z.coerce.number().int().pipe(z.union([z.literal(96), z.literal(180), z.literal(192), z.literal(512)]));

/** Іконка застосунку: жовте тло, темна тарілка-кільце з відкритим сегментом — той самий мотив, що й трекер дня. */
export async function GET(_req: Request, ctx: RouteContext<"/pwa-icon/[size]">) {
  const parsed = sizeSchema.safeParse((await ctx.params).size);
  if (!parsed.success) return new Response("Not found", { status: 404 });
  const s = parsed.data;
  const ring = Math.round(s * 0.56);
  const stroke = Math.max(3, Math.round(s * 0.045));
  return new ImageResponse(
    (
      <div style={{ width: s, height: s, background: "#ffc928", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width: ring,
            height: ring,
            borderRadius: "50%",
            border: `${stroke}px solid #1c1b17`,
            borderTopColor: "#fffdf8",
            display: "flex",
          }}
        />
      </div>
    ),
    { width: s, height: s },
  );
}
