import { vi } from "vitest";

export const CLAU_BONA = "clau-bona";

/** Un GitHub de mentida que només sap de gists, amb les mateixes regles que el de debò. */
export class GitHub {
  gist: string | null;
  connexio = true;
  /** GitHub talla les consultes sense clau quan una xarxa en fa massa */
  limit = false;
  peticions: string[] = [];

  constructor(gist: string | null = null) {
    this.gist = gist;
    vi.stubGlobal("fetch", (url: string, init: RequestInit = {}) => this.respon(url, init));
  }

  llegeix() {
    return JSON.parse(this.gist ?? "null") as Record<string, number> & {
      lamines: { id: string; ara: string[] }[];
      posats: { nom: string; color: string }[];
    };
  }

  get escriptures() {
    return this.peticions.filter((p) => !p.startsWith("GET")).length;
  }

  private respon(url: string, init: RequestInit): Promise<Response> {
    const metode = init.method ?? "GET";
    this.peticions.push(`${metode} ${url}`);
    if (!this.connexio) return Promise.reject(new TypeError("Failed to fetch"));

    const clau = new Headers(init.headers).get("Authorization");
    const json = (cos: unknown, status = 200) =>
      Promise.resolve(new Response(JSON.stringify(cos), { status }));

    if (url.startsWith("https://gist.githubusercontent.com/"))
      return Promise.resolve(new Response(this.gist));
    if (clau && clau !== `Bearer ${CLAU_BONA}`) return json({}, 401);
    if (metode !== "GET") {
      if (!clau) return json({}, 401);
      const { files } = JSON.parse(init.body as string) as {
        files: Record<string, { content: string }>;
      };
      this.gist = files["brillis.json"]!.content;
      return json(this.fitxa());
    }
    if (this.limit && !clau) return json({}, 403);
    if (url.includes("/users/")) return json(this.gist === null ? [] : [this.fitxa()]);
    return json(this.fitxa());
  }

  private fitxa() {
    const raw_url = "https://gist.githubusercontent.com/MarcLlobet/abc/raw/v1/brillis.json";
    return { id: "abc", files: { "brillis.json": { raw_url, content: this.gist } } };
  }
}
