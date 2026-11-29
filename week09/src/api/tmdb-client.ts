import ky from "ky";

const client = ky.create({ baseUrl: "/api/tmdb/", timeout: 10000, retry: 0 });

export function getTmdbClient() {
  return client;
}
