// Highlight id to article for the highlight board Read More link. Kept apart from article bodies so the browser bundle stays small. lib/articles.test.ts checks it matches content/articles.
export const HIGHLIGHT_ARTICLES: Record<string, { slug: string; title: string }> = {
  "f07bcc01-81c4-4206-b569-31ff23774b82": { slug: "gta-vi-99-metacritic-angry-players", title: "GTA VI Got a 99 and Record Sales, so Why Are Players Mad?" },
  "bfda6d02-a531-431d-b8fd-e3df386bd349": { slug: "ea-closes-bioware-track-record", title: "EA Closes BioWare: The Track Record Called This One" },
  "360ed345-0b03-443e-8c37-cd916473e60b": { slug: "bonfire-studios-closes-arkheron", title: "Bonfire Studios Shut Down 10 Days After Arkheron Launched. Ten Years, One Shot." },
  "5c891697-38e0-41cd-a648-7e44b016a6fd": { slug: "destiny-preservation-projects-bungie-drama-check", title: "Bungie Flew in the Destiny Preservationists. Then They Quit." },
};
