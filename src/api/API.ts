export interface APIsImage {
  id: number;
  mime: string;
  file_name: string;
  url: string;
}

export interface APIs {
  id: number;
  slug: string;
  title: string;
  content: string;
  published_at: string;
  created_at: string;
  updated_at: string;
  small_image?: APIsImage[];
  medium_image?: APIsImage[];
}

export interface APIssResponse {
  data: APIs[];
  meta: {
    current_page: number;
    from: number;
    last_page: number;
    per_page: number;
    to: number;
    total: number;
  };
}

export type SortOrder = "published_at" | "-published_at";

export interface GetAPIsParams {
  page?: number;
  size?: number;
  sort?: SortOrder;
  append?: ("small_image" | "medium_image")[];
}

const API_URL = "https://suitmedia-backend.suitdev.com/api/ideas";

export async function getIdeas({
  page = 1,
  size = 10,
  sort = "-published_at",
  append = ["small_image", "medium_image"],
}: GetAPIsParams = {}): Promise<APIssResponse> {
  const params = new URLSearchParams({
    "page[number]": String(page),
    "page[size]": String(size),
    sort,
  });

  append.forEach((field) => {
    params.append("append[]", field);
  });

  const response = await fetch(`${API_URL}?${params.toString()}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ideas (status ${response.status})`);
  }

  return response.json();
}
