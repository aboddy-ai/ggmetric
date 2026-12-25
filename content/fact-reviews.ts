/**
 * Aaron's decisions on fact changes deep research wants to make that are too big to apply on its own: a studio
 * closing, or a correction to a fact already on file (founding date, location, owner). Pending ones show at
 * GET /api/research/reviews (as "facts"); the pitch desk shows them to Aaron as F1, F2 and commits his answer here.
 */
export const APPROVED_FACT_REVIEWS: string[] = [
  "0b56f7f8-69b9-4a22-8fea-43dd8d345571", // Gameloft founded 1999-12-14
  "9f200954-e780-4fd8-a9ed-2b6645d8c711", // Insomniac founded 1994-02-28
  "129f5987-aad8-4778-b3f8-febb026fa8ae", // Santa Monica Studio owner: Sony Interactive Entertainment
  "57bab2e4-5319-46a3-ba2a-38792ed0b19b", // Bonfire Studios closed 2026-12-07
  "573ab673-52ec-40be-b480-1874d0274979", // Eclipse Glow Games location: Chengdu, Sichuan, China
  "359ab7d1-d180-417f-9860-024fc3895c8e", // Owlcat Games founded 2016-06-08
  "26aceefc-f62f-4393-9439-55f426be3719", // 3DClouds founded 2016-01-01
  "fc1d427c-de00-42cd-97bc-02a7497d5158", // Gaming Minds Studios founded 2009-06-18
  "948b444f-6dc9-44ce-9031-f39e4c86fd43", // S-Game location: Beijing, China
  "a6e40137-b626-4ff7-a4b3-522f4ba189db", // Behold Studios location: Toronto, Canada
  "f2c49ce9-6a42-460e-827a-16956c2dfc47", // Screen Burn founded 2015-08-19
  "09e4c764-e4c6-4ec2-8a3e-4d68df4f10cf", // PlayerUnknown Productions closed 2026-08-18
  "7261f2c6-ab1c-4185-86ec-ff3e758c53ad", // Jump Over the Age location: London, United Kingdom
  "f445205f-2db8-4acc-bfe9-3e01f1291932", // Eurocom Entertainment Software closed 2012-12-06
  "ff1fd619-8a56-4b27-8117-c2d31305a7c5", // Tribute Games founded 2011-05-09
  "de2fd231-d32c-4489-8eae-be6bf3f119e8", // Blind Squirrel Games location: Irvine, California, United States
  "e0634dd8-747d-4a6f-a80e-92c5901ada39", // Ryu Ga Gotoku Studio location: Shinagawa, Tokyo, Japan
];
export const REJECTED_FACT_REVIEWS: string[] = [
  "c4b02893-0737-48ff-8b52-d7ac7efbf6ec", // Capcom Production Studio 4 closed 2005-01-01 (year placeholder)
];
