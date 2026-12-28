/* Die wenigen Teile der Cloudflare-Umgebung, die Mat-Bot benutzt. Die vollständigen Typen vertragen sich nicht mit den
   Browser-Typen der Seite. */

declare module "cloudflare:workers" {
  export class DurableObject {
    constructor(ctx: DurableObjectState, env: unknown);
    protected ctx: DurableObjectState;
  }
  type DurableObjectState = {
    storage: {
      get<T>(name: string): Promise<T | undefined>;
      put(name: string, wert: unknown): Promise<void>;
      deleteAll(): Promise<void>;
      setAlarm(zeit: number): Promise<void>;
    };
  };
}
