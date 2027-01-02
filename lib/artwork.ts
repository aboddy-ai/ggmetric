export type GameArtSet = {
  cover: string;
  hero: string;
  shots: string[];
  /** Square or wide official art stays inside the frame instead of being cropped into a box. */
  fit?: "contain";
};

/** Official box art and key art from Steam, Microsoft, PlayStation, Nintendo, and publisher sites. */
export const GAME_ART: Record<string, GameArtSet> = {
  "pokemon-home": {
    cover: "https://images.igdb.com/igdb/image/upload/t_cover_big_2x/co2n5b.jpg",
    hero: "https://images.igdb.com/igdb/image/upload/t_1080p/ar98d.jpg",
    shots: [
      "https://images.igdb.com/igdb/image/upload/t_1080p/sc9ihd.jpg",
      "https://images.igdb.com/igdb/image/upload/t_1080p/sc9ih8.jpg",
      "https://images.igdb.com/igdb/image/upload/t_1080p/sc9ihc.jpg",
    ],
  },
  "path-of-exile-2": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2694490/c7c5fdc822e3dcb4cc39faf79d90d2d7d9a8834e/library_capsule_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2694490/38d0e2e13e32f2f140fdda780b66fd02c850db76/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2694490/e91a68cabd08ce676bb1a554a0205ac8b0ca6221/ss_e91a68cabd08ce676bb1a554a0205ac8b0ca6221.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2694490/cfee74ea0e4abcd5617b65b789b53541df3b5a31/ss_cfee74ea0e4abcd5617b65b789b53541df3b5a31.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2694490/69140f666c152c1af0cefb077fbc0b770f87e569/ss_69140f666c152c1af0cefb077fbc0b770f87e569.1920x1080.jpg",
    ],
  },
  "exodus": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3230960/91ea83ac9ff24751c63aec52ed109543bfea4d7e/library_capsule_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3230960/e66520f618fb33399b1e6a0641f24c5c935f85f3/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3230960/3b7f21f766e517fdaf34866c41798a1c96fc2e89/ss_3b7f21f766e517fdaf34866c41798a1c96fc2e89.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3230960/9adbabf4daa28cb82311875b96706f6c2739a119/ss_9adbabf4daa28cb82311875b96706f6c2739a119.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3230960/e931ee1f3e55d7d6968e164c8ebe2a77119d3517/ss_e931ee1f3e55d7d6968e164c8ebe2a77119d3517.1920x1080.jpg",
    ],
  },
  "arkheron": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3333850/391c53e09d21c0fef25cf7bc1b65a0e999dd1086/library_capsule_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3333850/da03aa5b995b50a829ac75554820f7272c3fae6b/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3333850/fa2b6a2d0123e7a14d86690a23b4ca6b1de78d63/ss_fa2b6a2d0123e7a14d86690a23b4ca6b1de78d63.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3333850/fd144c09c0b460d6f8c7c2f115817dd596242eb3/ss_fd144c09c0b460d6f8c7c2f115817dd596242eb3.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3333850/ee02ed4c0ba558e08a61edde8dd33e91f8f3d601/ss_ee02ed4c0ba558e08a61edde8dd33e91f8f3d601.1920x1080.jpg",
    ],
  },
  "phantom-blade-zero": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4115450/471e77854910665c03eb9a53ad06f2ac12903acd/library_capsule_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4115450/1cd52ca84a3d974c4206e9cb90231956324c5999/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4115450/f478e4ba5f5ba2e6c733be3a351c0b3e48af159d/ss_f478e4ba5f5ba2e6c733be3a351c0b3e48af159d.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4115450/90f17b4095bdd04874edb954e9cfa9b97f8aa0f0/ss_90f17b4095bdd04874edb954e9cfa9b97f8aa0f0.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4115450/53cc6faf8d70d29593495b2eaffc4c08761989ce/ss_53cc6faf8d70d29593495b2eaffc4c08761989ce.1920x1080.jpg",
    ],
  },
  // The free demo's Steam art; the game page is the full game (renamed from the demo Dec 28, 2026).
  "all-passengers-buckle-up": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5734740/848c1074e0ca2b12cb2ed5f61909fb94080ccebd/library_capsule_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5734740/df48f263bedcb97fde035f253172b20ab3c96dc4/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5734740/35d5683f4c4a2cb3d32e7e7ecc294fc0ae004d9b/ss_35d5683f4c4a2cb3d32e7e7ecc294fc0ae004d9b.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5734740/a1e0285fc8890170dc26399689562e16f7f1b856/ss_a1e0285fc8890170dc26399689562e16f7f1b856.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5734740/53825e5d3e864e50d0ed0050e2d5b02007b499f8/ss_53825e5d3e864e50d0ed0050e2d5b02007b499f8.1920x1080.jpg",
    ],
  },
  "drunken-goddess-reflux": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4150720/2115f81764d926edd8bf36ad837495c2adce1f10/library_capsule_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4150720/0b2e119f292fa34eb765f05684715f3a8cb5812e/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4150720/48edaab1d821ef2e8ffc3e233363ceb6b3c04a5d/ss_48edaab1d821ef2e8ffc3e233363ceb6b3c04a5d.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4150720/f354b24b2641c24ef45b396f5da6b117ed872d6a/ss_f354b24b2641c24ef45b396f5da6b117ed872d6a.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4150720/4a7e5afcd338d786241a08a8bfb7ebeabec2ffd4/ss_4a7e5afcd338d786241a08a8bfb7ebeabec2ffd4.1920x1080.jpg",
    ],
  },
  "warhammer-40-000-dark-heresy": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3710600/d6cf6c069c62d5a393976f5bcaabd3be172ba6e4/library_600x900_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3710600/a24ced96151ad38019615eacb6a9f0cd5d0a4be9/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3710600/cd2229a7ff133a38176eeec7db0272ad21269d7f/ss_cd2229a7ff133a38176eeec7db0272ad21269d7f.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3710600/cdccddcdb50955d35623a7ffeeb6df5a443b57d6/ss_cdccddcdb50955d35623a7ffeeb6df5a443b57d6.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3710600/6e3fae5412527c1f8b94dbfe2a0d477fd982e33e/ss_6e3fae5412527c1f8b94dbfe2a0d477fd982e33e.1920x1080.jpg",
    ],
  },
  "brotato": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1942280/library_600x900_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1942280/b71bcf668c1411086681df7ad5f23930f85eecfe/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1942280/ss_79be0eea0299da76bc50cef160fb669509f74e0b.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1942280/ss_9d7d1532397e65d39a3b63e3b25bd3adf7a81b37.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1942280/ss_8d4467bb3278d7f50bf457337bbe76d0053ebd83.1920x1080.jpg",
    ],
  },
  "big-walk": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1478500/5ce4747b1a7c3f3431fefd16976ce4316ac3615e/library_capsule_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1478500/f3bfb26a717fa99f84f4e831b1754e1f6a3032ad/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1478500/303352b4f2d93de55e332b2d5df0f30d1d256129/ss_303352b4f2d93de55e332b2d5df0f30d1d256129.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1478500/d593dcfbd88003db7081fab145543d9de18e7bc3/ss_d593dcfbd88003db7081fab145543d9de18e7bc3.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1478500/e0a0fcef59f6debeb39fc69ee52d0f20e3f0a659/ss_e0a0fcef59f6debeb39fc69ee52d0f20e3f0a659.1920x1080.jpg",
    ],
  },
  "rob-run": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4262460/69a7d94807fcdea67f649ecfa3da0aab369bd767/library_capsule_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4262460/61dff3c7ebce05c75d9d60d69440b099d16cfd02/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4262460/258546065bdba3f2dc14b476a6c0ba8caaf5b367/ss_258546065bdba3f2dc14b476a6c0ba8caaf5b367.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4262460/021a08079176959be882c88607b13727f49c470f/ss_021a08079176959be882c88607b13727f49c470f.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4262460/838584dd1348b5a85f8e9bc840fbfe2b689f556c/ss_838584dd1348b5a85f8e9bc840fbfe2b689f556c.1920x1080.jpg",
    ],
  },
  "baldurs-gate": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/228280/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/228280/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/228280/ss_2fcc25e3a728883b01cf02d19a3e8632dc194f82.600x338.jpg?t=1787947527",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/228280/ss_e4077f7e4f7ef603b3eee1b0fb40438fa8b88f72.600x338.jpg?t=1787947527",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/228280/ss_4dc0ef8eba9e523913976b2988431d29e1589fb6.600x338.jpg?t=1787947527",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/228280/ss_e040a240aa3c8adfd3f4d75dd8e81d019bab5912.600x338.jpg?t=1787947527"
    ]
  },
  "baldurs-gate-ii": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/257350/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/257350/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/257350/ss_e7b9946871e2b7554dabf67725ecaf3c48f831bd.600x338.jpg?t=1787947512",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/257350/ss_f78bb67a69252b7d70734bbd2034651430e0f0f1.600x338.jpg?t=1787947512",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/257350/ss_817383f1f02bad9bf940790ff4b984735babec0b.600x338.jpg?t=1787947512",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/257350/ss_1facad70b7f134c61ce7d266e080f1c1f1055cbb.600x338.jpg?t=1787947512"
    ]
  },
  "knights-of-the-old-republic": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/32370/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/32370/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/32370/ss_ab015a5ebe59f92fc333ad9316a3c2d5cf2f19d9.600x338.jpg?t=1681144833",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/32370/ss_14ccffa357661c7666076d9a1b856e145574e236.600x338.jpg?t=1681144833",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/32370/ss_41e5bed6736c83fe3ebd72b163f10102b24a1016.600x338.jpg?t=1681144833",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/32370/ss_c8060a76f29d0221dd87f1e89558ff359b7b89e6.600x338.jpg?t=1681144833"
    ]
  },
  "jade-empire": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/7110/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/7110/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/7110/0000001310.600x338.jpg?t=1777494940",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/7110/0000001311.600x338.jpg?t=1777494940",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/7110/0000001312.600x338.jpg?t=1777494940",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/7110/0000001313.600x338.jpg?t=1777494940"
    ]
  },
  "mass-effect": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/17460/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/17460/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/17460/0000006620.600x338.jpg?t=1777395273",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/17460/0000006621.600x338.jpg?t=1777395273",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/17460/0000006622.600x338.jpg?t=1777395273",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/17460/0000006623.600x338.jpg?t=1777395273"
    ]
  },
  "dragon-age-origins": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/47810/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/47810/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/47810/ss_7fe94447069d399c8b32c125d684ec7b255600ba.600x338.jpg?t=1782471846",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/47810/ss_32fa8fda83dcb8152ba6d83bda8379eb1bf6ed2c.600x338.jpg?t=1782471846",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/47810/ss_6d3f7f75d007bc2efe93b1f230b66850757001db.600x338.jpg?t=1782471846",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/47810/ss_2ed7d42701bb8d97b5eaab3f26c9be5e37dc0957.600x338.jpg?t=1782471846"
    ]
  },
  "mass-effect-2": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/2362420/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/2362420/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2362420/ss_71ad1e34f9d1bd6cf8038dc6d0746d3ece8c2c0c.600x338.jpg?t=1777395242",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2362420/ss_d8d162f5fd3e85d4aa8778281f6cabaae42eeb5a.600x338.jpg?t=1777395242",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2362420/ss_3f3d619d2eb3128f0d038b1c02a47edb17d66d70.600x338.jpg?t=1777395242",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2362420/ss_c60f33a856de3a2e706517d7cd007a575c98778e.600x338.jpg?t=1777395242"
    ]
  },
  "dragon-age-ii": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1238040/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1238040/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238040/ss_08f5feb266436f0b100c47d23c6305c9e3d3fa38.600x338.jpg?t=1777396277",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238040/ss_2c52bee825d75df0ab211bb47176375aa31ce800.600x338.jpg?t=1777396277",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238040/ss_41c7e848fd776244f567d9dc11080a6d05d0b43d.600x338.jpg?t=1777396277",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238040/ss_07de634732f41f4e2de7f282afe27d80d326b080.600x338.jpg?t=1777396277"
    ]
  },
  "mass-effect-3": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1238020/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1238020/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238020/ss_027ef6b2b0bb33746b09cdb015a86d12aeae2272.600x338.jpg?t=1779987586",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238020/ss_762f74215d108efdef60967934d4aecbf3963c86.600x338.jpg?t=1779987586",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238020/ss_8c0f5309e1f038caa23c8528bfa9c0bbacab1582.600x338.jpg?t=1779987586",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238020/ss_24130636a887da6654cc8337790f734d04567b2b.600x338.jpg?t=1779987586"
    ]
  },
  "dragon-age-inquisition": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1222690/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1222690/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1222690/ss_4c90bdbb1c2567edec0778f2e8956d1a8ff1b4c3.600x338.jpg?t=1779987585",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1222690/ss_a106df995b9051e24ebe5abdec168ea3495bfda4.600x338.jpg?t=1779987585",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1222690/ss_e8e2d622313d983fc9eb3fd824a2e0401c247780.600x338.jpg?t=1779987585",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1222690/ss_df4fb7825aef29e53e4b3e5dbb6c8dc6cd6e16d9.600x338.jpg?t=1779987585"
    ]
  },
  "mass-effect-andromeda": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1238000/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1238000/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238000/ss_3bebdd5c7575faf743e28ecbf51d73cbcea491a3.600x338.jpg?t=1779987589",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238000/ss_7cf27c2a247bb46834764760b7e4a30afa785ba9.600x338.jpg?t=1779987589",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238000/ss_016aed121b497aa916a69b6e33d15ab8371c4283.600x338.jpg?t=1779987589",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1238000/ss_fcc2e4827d905d971e2d1a5e0e23dc0be050cc7f.600x338.jpg?t=1779987589"
    ]
  },
  "dragon-age-the-veilguard": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1845910/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1845910/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1845910/ss_a252774678fde933d4fbee722db855b731b0e627.600x338.jpg?t=1777414790",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1845910/ss_94c6e6f26435702105b83e76804cd27710543fcc.600x338.jpg?t=1777414790",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1845910/ss_e1cb223c41c80599db057d4101266b4da0d254d3.600x338.jpg?t=1777414790",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1845910/ss_89d0a2e20fd17f28f78bffefc563d2ff246f0e65.600x338.jpg?t=1777414790"
    ]
  },
  "gears-5": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1097840/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1097840/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1097840/ss_7f5ef63810c77809b65c19734ba66ea56cf15ee2.600x338.jpg?t=1780003997",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1097840/ss_9429a77bad31287dc7c68a6925eb893eeee65f5e.600x338.jpg?t=1780003997",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1097840/ss_4869da09b43f0a38ee69e36c76e9a88d5641f03a.600x338.jpg?t=1780003997",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1097840/ss_fedf48da899ad212d37b0ff7c908d9e93328b13a.600x338.jpg?t=1780003997"
    ]
  },
  "gears-tactics": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1184050/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1184050/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1184050/ss_5b509d4daecd5a75a5307b1f9734749c264cafdd.600x338.jpg?t=1694616448",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1184050/ss_562bc29afd9a6a68376b50bd895231b9bcee3901.600x338.jpg?t=1694616448",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1184050/ss_469e87d3d0fc153b8d905a10b469400943bd3982.600x338.jpg?t=1694616448",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1184050/ss_fc50978674ccda8f2e255f5be2e50d6d85d37302.600x338.jpg?t=1694616448"
    ]
  },
  "gears-of-war-reloaded": {
    "cover": "https://store-images.s-microsoft.com/image/apps.55549.14083498106527717.baf556ff-4380-4b5b-9e66-afb4977d6535.ed9482e8-90c6-4198-952b-9a084078cb92",
    "hero": "https://store-images.s-microsoft.com/image/apps.28335.14083498106527717.9ead5e24-2930-400c-b5af-fa93c72ee8a7.149dfdad-28fb-498d-8099-a92842fbf429",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2523720/e6bef9bcc5a0df5ac35414f12d0163c1980dd0b2/ss_e6bef9bcc5a0df5ac35414f12d0163c1980dd0b2.600x338.jpg?t=1757024702",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2523720/682b195f070e866bb5c203bf0694ce45d6f61ff1/ss_682b195f070e866bb5c203bf0694ce45d6f61ff1.600x338.jpg?t=1757024702",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2523720/157a782d8a915d724f6ba6b700dd480fdf205025/ss_157a782d8a915d724f6ba6b700dd480fdf205025.600x338.jpg?t=1757024702",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2523720/1a57636545c6b5019636c089aa060c0a311310fa/ss_1a57636545c6b5019636c089aa060c0a311310fa.600x338.jpg?t=1757024702"
    ]
  },
  "gears-of-war-e-day": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/3010850/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/3010850/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3010850/82631b6762963c60ad1ea684fac235686a10027b/ss_82631b6762963c60ad1ea684fac235686a10027b.600x338.jpg?t=1792692888",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3010850/37897def33e3cf6f7783c853aafb8dcc48b16a69/ss_37897def33e3cf6f7783c853aafb8dcc48b16a69.600x338.jpg?t=1792692888",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3010850/4a5afdf34569097c3db927612f24a24c8766a956/ss_4a5afdf34569097c3db927612f24a24c8766a956.600x338.jpg?t=1792692888",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3010850/9a6bfbc4ee6c9ad07493769c20a43271f554490a/ss_9a6bfbc4ee6c9ad07493769c20a43271f554490a.600x338.jpg?t=1792692888"
    ]
  },
  "gears-of-war-ultimate-edition": {
    "cover": "https://store-images.s-microsoft.com/image/apps.2678.13510798884671596.04227bb2-4efd-4b7d-9781-e52626ebb47f.6187888f-814a-4442-bb7b-859746425162",
    "hero": "https://store-images.s-microsoft.com/image/apps.60214.13510798884671596.04227bb2-4efd-4b7d-9781-e52626ebb47f.79570f08-a10f-4d96-8ad6-90c35c3b5cce",
    "shots": [
      "https://store-images.s-microsoft.com/image/apps.12081.13510798884671596.5fba55a7-5b3f-46a8-9e8f-d1c8d6e01e64.b13d1bba-adf1-45c0-bf60-e6793e005a81",
      "https://store-images.s-microsoft.com/image/apps.45103.13510798884671596.3cded107-bf21-4796-a71b-3cf6ec5bcbd2.a428df74-e725-4806-a867-e01cb169ac48",
      "https://store-images.s-microsoft.com/image/apps.19668.13510798884671596.0838e926-27da-4f97-b9b2-61b5c4f677d0.2db7e762-dc58-40ad-ba17-3da8ab68d674",
      "https://store-images.s-microsoft.com/image/apps.61008.13510798884671596.bdd44286-66a3-4037-93b8-18f07eb2409d.a8b46280-df56-43d2-abe9-2a5124c513f4"
    ]
  },
  "gears-of-war-4": {
    "cover": "https://store-images.s-microsoft.com/image/apps.11650.13510798887356280.235dc311-b50e-403c-af16-ceffcc2c2399.99b85445-285f-4bc9-a0ec-53e5c36b1ae3",
    "hero": "https://store-images.s-microsoft.com/image/apps.6102.13510798887356280.9398b0dd-2ecf-4973-9380-576d1d374a25.92d12017-af9a-41ae-b97a-8213710cdb49",
    "shots": [
      "https://store-images.s-microsoft.com/image/apps.34315.13510798887356280.41621d11-dd2e-423d-a6ee-651fe809a9ba.12dd5576-8901-44cf-b6e0-fe76aaf50abc",
      "https://store-images.s-microsoft.com/image/apps.47672.13510798887356280.8ddbe765-8423-40ec-86dd-d1eb19533e61.fbbd53c6-c90e-4aed-adda-e74b26c01c18"
    ]
  },
  "call-of-duty-4-modern-warfare": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/7940/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/7940/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/7940/0000002987.600x338.jpg?t=1780962383",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/7940/0000002988.600x338.jpg?t=1780962383",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/7940/0000002989.600x338.jpg?t=1780962383",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/7940/0000002990.600x338.jpg?t=1780962383"
    ]
  },
  "call-of-duty-ghosts": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/209160/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/209160/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/209160/ss_40eccd8d9da36152496ed7cb625f1b3cde3848ac.600x338.jpg?t=1780963043",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/209160/ss_4034e8573255a5cca333b42bb78aea9ec05118dc.600x338.jpg?t=1780963043",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/209160/ss_007e6bb9311b3ebfc9441a6965699abc1f66971c.600x338.jpg?t=1780963043",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/209160/ss_f62dec40365369a31ecf04691fcabec9fed042bd.600x338.jpg?t=1780963043"
    ]
  },
  "call-of-duty-infinite-warfare": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/292730/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/292730/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292730/ss_06a937d7ec971add2992fe89db4aa8ee1ac1ae30.600x338.jpg?t=1755558170",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292730/ss_070ecaa1693fe37fcdfc378460f88415d6c8d3e3.600x338.jpg?t=1755558170",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292730/ss_efc49b2a3948f058b9d9d527edbebec537b311fc.600x338.jpg?t=1755558170",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292730/ss_10e254ff7c7efb5d7e2767065100a6d9ad23906a.600x338.jpg?t=1755558170"
    ]
  },
  "call-of-duty-modern-warfare-2": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/10180/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/10180/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/10180/ss_51a130e076354ed7aa025fda1ef9ba62c3ed767a.600x338.jpg?t=1780962606",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/10180/ss_9a8893322d2e4718bb3ad762fa2d9deb07a012a6.600x338.jpg?t=1780962606",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/10180/ss_5e5937d034aeec6baad838229c2466165e4e0950.600x338.jpg?t=1780962606",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/10180/ss_6a0b262647f584bf40f91b812a4e6cc8e37ba808.600x338.jpg?t=1780962606"
    ]
  },
  "call-of-duty-modern-warfare-2019": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/2000950/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/2000950/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2000950/ss_9cd9585e9eed5acb963d3462c594cfce341e6b64.600x338.jpg?t=1778886798",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2000950/ss_aa043742143d678b18c27c6035c23ea8a1c26544.600x338.jpg?t=1778886798",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2000950/ss_8cfeab83b903aeb2939481f4ed932aa01d879434.600x338.jpg?t=1778886798",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2000950/ss_c15d3bbc88fb942c72663e89cb6e0e23aad6cec3.600x338.jpg?t=1778886798"
    ]
  },
  "call-of-duty-modern-warfare-3": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/42680/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/42680/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/42680/ss_9049aad3d1d6d6023fd3c8585b33444e052e1c7a.600x338.jpg?t=1788479870",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/42680/ss_9f1fa5b5127f5d079baeed252c9f951d504f5f8d.600x338.jpg?t=1788479870",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/42680/ss_340b7fdaf9975d3605ae58d05866bd76217b6f1e.600x338.jpg?t=1788479870",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/42680/ss_d36b4d8da4691318e6d8138b7a28ee6c41ce5cec.600x338.jpg?t=1788479870"
    ]
  },
  "call-of-duty-modern-warfare-4": {
    "cover": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4435490/c71bc2cb60e440d1a0d2435d0c06c4d4a4050edf/library_capsule_2x.jpg?t=1792806931",
    "hero": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4435490/0c492be3204835d71e8b454b6eb1817f8ff68c0d/header.jpg?t=1792806931",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4435490/ee5f6b6aebe4dc9e86b49c4e309d361b132df308/ss_ee5f6b6aebe4dc9e86b49c4e309d361b132df308.600x338.jpg?t=1792806931",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4435490/6b8f4040a1e923f036e04d9eb21ecb0f866be57e/ss_6b8f4040a1e923f036e04d9eb21ecb0f866be57e.600x338.jpg?t=1792806931",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4435490/10d6a60711209aa8019cedab4667532af49f5d2a/ss_10d6a60711209aa8019cedab4667532af49f5d2a.600x338.jpg?t=1792806931",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4435490/69ebde0b83f6d45a259494397402df7a9f5fa50a/ss_69ebde0b83f6d45a259494397402df7a9f5fa50a.600x338.jpg?t=1792806931"
    ]
  },
  "call-of-duty-modern-warfare-ii-2022": {
    "cover": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3595230/89267cd5928eebbb7ec07562e912717eba09ebc2/library_capsule_2x.jpg?t=1778886532",
    "hero": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3595230/ce4d5e53b36cb9d3c4309d1df72bf8663bbbc7ef/header.jpg?t=1778886532",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3595230/1c3624c55a8b7d6f49f9ffe7f8e4a2ac71aab0c6/ss_1c3624c55a8b7d6f49f9ffe7f8e4a2ac71aab0c6.600x338.jpg?t=1778886532",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3595230/c06cc6508d956e43f97e08a6126f069364e14775/ss_c06cc6508d956e43f97e08a6126f069364e14775.600x338.jpg?t=1778886532",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3595230/dd05935dce85d5d334b86609f9488113fc8aad30/ss_dd05935dce85d5d334b86609f9488113fc8aad30.600x338.jpg?t=1778886532",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3595230/b1232b0c2f0f854ef006a598a7952ae24ebd0bea/ss_b1232b0c2f0f854ef006a598a7952ae24ebd0bea.600x338.jpg?t=1778886532"
    ]
  },
  "call-of-duty-warzone": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1962663/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1962663/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1962663/9263884bebe73028931c27e01d1b6f687fe3951e/ss_9263884bebe73028931c27e01d1b6f687fe3951e.600x338.jpg?t=1789748005",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1962663/46181762c5c1a1f039c33a91833c578b94cc6f00/ss_46181762c5c1a1f039c33a91833c578b94cc6f00.600x338.jpg?t=1789748005",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1962663/fd6baaf9884e4a23d7f1cf2282c91ac6613d93c0/ss_fd6baaf9884e4a23d7f1cf2282c91ac6613d93c0.600x338.jpg?t=1789748005",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1962663/7662c01b2ef1e609c8bc1ab2214e393916eb4421/ss_7662c01b2ef1e609c8bc1ab2214e393916eb4421.600x338.jpg?t=1789748005"
    ]
  },
  "destiny-2": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1085660/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1085660/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1085660/d7038cee22b9de60003e7bbc07d65069ad6044ab/ss_d7038cee22b9de60003e7bbc07d65069ad6044ab.600x338.jpg?t=1781815889",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1085660/766aedcb8d2eb8fcb08002919ee10f5ac6c02d79/ss_766aedcb8d2eb8fcb08002919ee10f5ac6c02d79.600x338.jpg?t=1781815889",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1085660/d3a51ac12ac9b30af96b7e7a5bcef8f56abf5ca4/ss_d3a51ac12ac9b30af96b7e7a5bcef8f56abf5ca4.600x338.jpg?t=1781815889",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1085660/2349f3a573a24b1b655c6572cac875dc5b2a614b/ss_2349f3a573a24b1b655c6572cac875dc5b2a614b.600x338.jpg?t=1781815889"
    ]
  },
  "destiny-2-forsaken": {
    "cover": "https://store-images.s-microsoft.com/image/apps.29106.14257090513380036.a2aed766-467a-425e-bbea-26826947f931.bd52a4c8-1731-494a-adcd-3a6f767dbd99",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1090150/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1090150/3b214b5fe5399aee1c6b452805c2dffa25b41d55/ss_3b214b5fe5399aee1c6b452805c2dffa25b41d55.600x338.jpg?t=1781024443",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1090150/ss_4429d2c1a2cbb47a8062dc2064efb9bcca32c781.600x338.jpg?t=1781024443",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1090150/ss_6cee3e3e1e64777f00da888f913eac593b62eb60.600x338.jpg?t=1781024443",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1090150/ss_c8761bf3d796c4108be84f61b056c163ea7aea42.600x338.jpg?t=1781024443"
    ]
  },
  "destiny-2-lightfall": {
    "cover": "https://store-images.s-microsoft.com/image/apps.63552.13523722178241858.824859ab-95ff-4035-a1d4-de8a692f708f.c0637ec2-1391-4c9c-b0fd-2a928f9fe3cf",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1945340/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1945340/ss_abaef766fe06870ea9bb5b12fa47b6e09906a839.600x338.jpg?t=1765904449",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1945340/ss_b5b4b2b26480cc4f4d028a6b6a0651f5d7523d22.600x338.jpg?t=1765904449",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1945340/ss_1a7b691560cc2b1026750fb89ba1b15d306ae252.600x338.jpg?t=1765904449",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1945340/ss_5d307ba87bf6ab85b4f12683ebb53e850e5126f1.600x338.jpg?t=1765904449"
    ]
  },
  "destiny-2-the-edge-of-fate": {
    "cover": "https://store-images.s-microsoft.com/image/apps.51283.14410610630653241.c45e30b2-952b-4de2-8f3e-d71d582acbd6.feedead1-6d8a-42a9-90c7-296bd9eae251",
    "hero": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3186490/cf760db5a9d838da521f50b5b3f1b82a970c59e4/header.jpg?t=1781025459",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3186490/ceb593f1bb74cf1f340d6b1e760cacd91fdc16fc/ss_ceb593f1bb74cf1f340d6b1e760cacd91fdc16fc.600x338.jpg?t=1781025459",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3186490/17c976c9b6c8bfb3e13e3b3e3ac6b92f08fb99f1/ss_17c976c9b6c8bfb3e13e3b3e3ac6b92f08fb99f1.600x338.jpg?t=1781025459",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3186490/92ba16bcd621e978aca73b530fb7737775d89269/ss_92ba16bcd621e978aca73b530fb7737775d89269.600x338.jpg?t=1781025459",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3186490/55007e6378736a64351376000588bdce745c2e1f/ss_55007e6378736a64351376000588bdce745c2e1f.600x338.jpg?t=1781025459"
    ]
  },
  "destiny-2-the-final-shape": {
    "cover": "https://store-images.s-microsoft.com/image/apps.50320.14236348481901863.bc17eb32-efff-4d5d-a105-33e8b7552c35.babe4b17-73d1-4b09-936f-cf6ca11793a6",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/2336880/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2336880/ss_8563c3edcd9f493b8037b5be1b7cc039fc6e571f.600x338.jpg?t=1765904452",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2336880/ss_96701f6dd2bc5ad46e7e4f9670e7a7ae2d2a7f93.600x338.jpg?t=1765904452",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2336880/ss_7648d38cdf0624839e9da37a9b8fbed15ecf4325.600x338.jpg?t=1765904452",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2336880/ss_f18e4a286e569c65d254479f6881cc450f0e4441.600x338.jpg?t=1765904452"
    ]
  },
  "destiny-2-the-witch-queen": {
    "cover": "https://store-images.s-microsoft.com/image/apps.43487.13829507653882719.645822e9-76ab-4cd2-8081-005963f16bb5.469473ea-3532-43a9-b3ad-a0bd4fa47efb",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1656330/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1656330/ss_49004d661aca53cbe224b05b34017d697d2e343c.600x338.jpg?t=1765904449",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1656330/ss_95b5a4f37bcad39c9dfcafb422c94e70a6e18a2f.600x338.jpg?t=1765904449",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1656330/ss_a1f2969a7770fec1cf83a95d60f578d0b15fb6dd.600x338.jpg?t=1765904449",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1656330/ss_ce98f639a6807d0fc0b1ca237958d8d3499740f9.600x338.jpg?t=1765904449"
    ]
  },
  "fable": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/2769570/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/2769570/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2769570/6f4dc2bfc34f503b0cdd5f768c28970e7443956e/ss_6f4dc2bfc34f503b0cdd5f768c28970e7443956e.600x338.jpg?t=1788984944",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2769570/8716ec59301f92bb96c6e26ceb665c3330d8166a/ss_8716ec59301f92bb96c6e26ceb665c3330d8166a.600x338.jpg?t=1788984944",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2769570/ce5d833dac14d307e5843e6f136ee28fe4e01980/ss_ce5d833dac14d307e5843e6f136ee28fe4e01980.600x338.jpg?t=1788984944",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2769570/65abd1454b56df19a52dcdbb61f7c1b80affc3ab/ss_65abd1454b56df19a52dcdbb61f7c1b80affc3ab.600x338.jpg?t=1788984944"
    ]
  },
  "forza-horizon-4": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1293830/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1293830/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1293830/ss_e88792a0331f460d913ac05203f7c1b12112b14c.600x338.jpg?t=1734336342",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1293830/ss_d2046bdb2f6acdf9b88c3c168e9eaec38495f063.600x338.jpg?t=1734336342",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1293830/ss_e872c3153b246b4f595d7106976c6e63d4185c45.600x338.jpg?t=1734336342",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1293830/ss_56d3181c30a7975a46c4f2d8391861890508d7ba.600x338.jpg?t=1734336342"
    ]
  },
  "forza-horizon-5": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1551360/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1551360/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1551360/ss_cf56e25a0290556ba83229eb0ab370d10be0407c.600x338.jpg?t=1788546569",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1551360/ss_00f0090174380eeaf8753bd3d1028b6772c3aebf.600x338.jpg?t=1788546569",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1551360/ss_b65236b365315ebb6da6114ce42cd74b59cab3c8.600x338.jpg?t=1788546569",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1551360/ss_0a13a7ccd38e7c3e6a5f1720050732833b53b6a8.600x338.jpg?t=1788546569"
    ]
  },
  "forza-horizon-6": {
    "cover": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2483190/711e39803402def82a90e1f31578c64744f952f3/library_capsule_2x.jpg?t=1791312088",
    "hero": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2483190/bd1e762f4720cb68af365f2e41d002f14dd74fbf/header_alt_assets_5.jpg?t=1791312088",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2483190/706eb79418b2a74192de059693ddcbfaa803108a/ss_706eb79418b2a74192de059693ddcbfaa803108a.600x338.jpg?t=1791312088",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2483190/383ace7815eaa8f8f5128a58fd8ca7df911d3e14/ss_383ace7815eaa8f8f5128a58fd8ca7df911d3e14.600x338.jpg?t=1791312088",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2483190/d4b81f0cafcfba410371e53bd696fb5cc9b434c0/ss_d4b81f0cafcfba410371e53bd696fb5cc9b434c0.600x338.jpg?t=1791312088",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2483190/041b9a2854dc647bf54d7d8b36d2f4186ed72c13/ss_041b9a2854dc647bf54d7d8b36d2f4186ed72c13.600x338.jpg?t=1791312088"
    ]
  },
  "ghost-of-tsushima": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/2215430/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/2215430/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2215430/ss_51eb1a47a41271abb0aa781de576f704d95b601b.600x338.jpg?t=1763409398",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2215430/ss_d60e16422fc1605181e0fedee3e2cfc1e02c750e.600x338.jpg?t=1763409398",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2215430/ss_11409331d57966ef193d66ffcded569d02a4e034.600x338.jpg?t=1763409398",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2215430/ss_bd593bab36968778b95ed4a1a12ec82d2350d351.600x338.jpg?t=1763409398"
    ]
  },
  "grand-theft-auto-iv": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/12210/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/12210/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/12210/0000006360.600x338.jpg?t=1721061564",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/12210/0000006361.600x338.jpg?t=1721061564",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/12210/0000006362.600x338.jpg?t=1721061564",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/12210/0000006363.600x338.jpg?t=1721061564"
    ]
  },
  "grand-theft-auto-v": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/271590/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/271590/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/271590/ss_32aa18ab3175e3002217862dd5917646d298ab6b.600x338.jpg?t=1765387725",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/271590/ss_2744f112fa060320d191a50e8b3a92441a648a56.600x338.jpg?t=1765387725",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/271590/ss_da39c16db175f6973770bae6b91d411251763152.600x338.jpg?t=1765387725",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/271590/ss_bd5db78286be0a7c6b2c62519099a9e27e6b06f3.600x338.jpg?t=1765387725"
    ]
  },
  "halo-3": {
    "cover": "https://store-images.s-microsoft.com/image/apps.32635.13744479854832406.0affa1b0-655f-49af-ab66-9c9ccd71090c.75be220c-443f-4f73-b3af-4dfcd5da2e9c",
    "hero": "https://store-images.s-microsoft.com/image/apps.50184.13744479854832406.0affa1b0-655f-49af-ab66-9c9ccd71090c.af0c6d9b-8058-4a50-824b-29825ef61764",
    "shots": [
      "https://store-images.s-microsoft.com/image/apps.49680.13744479854832406.0affa1b0-655f-49af-ab66-9c9ccd71090c.873d8c05-11b3-477d-83eb-de379582cb52",
      "https://store-images.s-microsoft.com/image/apps.629.13744479854832406.0affa1b0-655f-49af-ab66-9c9ccd71090c.59460249-8b62-42a1-b95f-dae3edea3e2c",
      "https://store-images.s-microsoft.com/image/apps.2305.13744479854832406.0affa1b0-655f-49af-ab66-9c9ccd71090c.b2c195ad-efa0-4e91-8406-cae19b2dcd8d",
      "https://store-images.s-microsoft.com/image/apps.30908.13744479854832406.0affa1b0-655f-49af-ab66-9c9ccd71090c.c4d8ed5b-1a0f-4681-8c29-7dcb12478e25"
    ]
  },
  "halo-3-odst": {
    "cover": "https://store-images.s-microsoft.com/image/apps.2102.13864993269528338.f679d54e-852a-4c09-8bce-436e836520e4.6effe57f-f3ee-45f2-a0b0-131caab0a6cb",
    "hero": "https://store-images.s-microsoft.com/image/apps.61843.13864993269528338.f679d54e-852a-4c09-8bce-436e836520e4.b8f0540d-9178-4209-999d-1f66dc36c6c0",
    "shots": [
      "https://store-images.s-microsoft.com/image/apps.59171.14611981552113165.54f06945-19a9-4643-b188-23396f6b14cf.3c889894-a816-44b5-b80c-18bca5ee5288",
      "https://store-images.s-microsoft.com/image/apps.61836.14611981552113165.54f06945-19a9-4643-b188-23396f6b14cf.198ad377-5aa0-4e29-9c2c-b0eaaf045a93",
      "https://store-images.s-microsoft.com/image/apps.3089.14611981552113165.54f06945-19a9-4643-b188-23396f6b14cf.fa2663f6-0cc2-4077-aa3c-3bf2b7d1f3aa",
      "https://store-images.s-microsoft.com/image/apps.32018.14611981552113165.54f06945-19a9-4643-b188-23396f6b14cf.57921a79-a939-45e7-9e2f-ecab1df23fc7"
    ]
  },
  "halo-reach": {
    "cover": "https://store-images.s-microsoft.com/image/apps.13279.13531531932619944.82dbf3be-c184-4698-8305-d3e67ea97305.e91f386c-c20a-4d02-93db-c394c89272eb",
    "hero": "https://store-images.s-microsoft.com/image/apps.11841.13531531932619944.82dbf3be-c184-4698-8305-d3e67ea97305.aea3a546-986c-46c1-af84-4ea543ac437f",
    "shots": [
      "https://store-images.s-microsoft.com/image/apps.32737.13524309911987778.35f3f8c4-2e69-4fc4-b57f-a9780ca2c870.8a6c31a3-6624-4f1e-b6a0-165234e42565",
      "https://store-images.s-microsoft.com/image/apps.23010.13524309911987778.35f3f8c4-2e69-4fc4-b57f-a9780ca2c870.69cca055-1f7e-4dec-9b84-447a43650760",
      "https://store-images.s-microsoft.com/image/apps.39106.13524309911987778.35f3f8c4-2e69-4fc4-b57f-a9780ca2c870.340a47a6-e86e-4e5b-8bf8-93e084c7f405",
      "https://store-images.s-microsoft.com/image/apps.2974.13524309911987778.35f3f8c4-2e69-4fc4-b57f-a9780ca2c870.af940bd9-d2ba-44ba-b979-4928d5a3ae42"
    ]
  },
  "marathon": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/3065800/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/3065800/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3065800/8d6f12e089ef10ea63ce7dedb75225bc94670480/ss_8d6f12e089ef10ea63ce7dedb75225bc94670480.600x338.jpg?t=1786061300",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3065800/43cd320382cb63d6eba654d6fd47d4faf76dac89/ss_43cd320382cb63d6eba654d6fd47d4faf76dac89.600x338.jpg?t=1786061300",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3065800/0e2c92f7cdf26d06c793101b26efb572ac8b3102/ss_0e2c92f7cdf26d06c793101b26efb572ac8b3102.600x338.jpg?t=1786061300",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3065800/2c6cd7296eea42d71cf6ca061adf3853393b3a13/ss_2c6cd7296eea42d71cf6ca061adf3853393b3a13.600x338.jpg?t=1786061300"
    ]
  },
  "marvels-spider-man": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1817070/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1817070/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1817070/ss_dfe778bf6d66e952e4acd4e1f926f7615b609ddf.600x338.jpg?t=1787838689",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1817070/ss_427677cf78195df94702f0a963cd9eaeb9d8935a.600x338.jpg?t=1787838689",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1817070/ss_dfba6f2477bfa42be69ddfdffbd421d3943d20bf.600x338.jpg?t=1787838689",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1817070/ss_5b5448df07bc74ba236f2c007fd0ec19cc1d22b6.600x338.jpg?t=1787838689"
    ]
  },
  "marvels-spider-man-2": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/2651280/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/2651280/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2651280/ss_e4b67059ddedaeebd91fce113745f3eb99736f56.600x338.jpg?t=1763569811",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2651280/ss_b4be948946130b7e140be82f24f1f9ccefae9117.600x338.jpg?t=1763569811",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2651280/ss_f4140ba12158b812d9c1adc86c484d8e84b92e92.600x338.jpg?t=1763569811",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2651280/ss_7ef8bc176702470fdc73f62f8e537c3912e70444.600x338.jpg?t=1763569811"
    ]
  },
  "marvels-spider-man-miles-morales": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1817190/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1817190/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1817190/ss_a240e0c6f37569493ed749d9317718d8ce9f5d18.600x338.jpg?t=1787838710",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1817190/ss_02bb2ac97c3ce854344a537d9ed89c70ba45c3d3.600x338.jpg?t=1787838710",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1817190/ss_616a0e2ab905281a483d99d0e1f07fc0749770d2.600x338.jpg?t=1787838710",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1817190/ss_1950c472438a5ccde0f9e7c112dceaddd7cd52f1.600x338.jpg?t=1787838710"
    ]
  },
  "max-payne-3": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/204100/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/204100/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/204100/ss_84fc2ba217ce04ec4b782f9f5ccc09d20980f220.600x338.jpg?t=1718391374",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/204100/ss_b442d79fbc45be2cb773d3de6f7b40fa5f126588.600x338.jpg?t=1718391374",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/204100/ss_4ae054ce0dd3563aea20d8f76630ea4caff878d2.600x338.jpg?t=1718391374",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/204100/ss_6e329c5ed6d471c55ef7e04c9aac309005bfa734.600x338.jpg?t=1718391374"
    ]
  },
  "ratchet-and-clank-rift-apart": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1895880/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1895880/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1895880/ss_852202ce40cd9c558f7f732a9c2e23a6980bca6f.600x338.jpg?t=1787838873",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1895880/ss_31b29f38b6c97cf8c4cd80936f2defd347a62091.600x338.jpg?t=1787838873",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1895880/ss_5d2c999ecdccbc200121318b479bf0bdeb16b9b9.600x338.jpg?t=1787838873",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1895880/ss_ba3c36a6efab13bae80058565deec546d8962594.600x338.jpg?t=1787838873"
    ]
  },
  "red-dead-online": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1404210/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1404210/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1404210/ss_d9df4417af3fb8689293dcfe984070df4800215f.600x338.jpg?t=1759502979",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1404210/ss_11910cbe7b91268b17351baf2720af4f39395c08.600x338.jpg?t=1759502979",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1404210/ss_f84914f1d33becb92037057e70f9699dda5c74e4.600x338.jpg?t=1759502979",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1404210/ss_5d630173ec9e53bd0c6740c6b34141718a2fd6a6.600x338.jpg?t=1759502979"
    ]
  },
  "red-dead-redemption": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/2668510/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/2668510/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2668510/ss_ba2c07c5db3da423ea658a49dd7a1aef30cdd43f.600x338.jpg?t=1781132266",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2668510/ss_b44b734bf7ffdb7f6c4b5b3d1001f31f8eee01fc.600x338.jpg?t=1781132266",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2668510/ss_05772b62ff72903c917ed271ee31fb540a334325.600x338.jpg?t=1781132266",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2668510/ss_6577ffb3592613a13366aa3680d23578dd9099a2.600x338.jpg?t=1781132266"
    ]
  },
  "red-dead-redemption-2": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1174180/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1174180/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1174180/ss_66b553f4c209476d3e4ce25fa4714002cc914c4f.600x338.jpg?t=1759502961",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1174180/ss_bac60bacbf5da8945103648c08d27d5e202444ca.600x338.jpg?t=1759502961",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1174180/ss_668dafe477743f8b50b818d5bbfcec669e9ba93e.600x338.jpg?t=1759502961",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1174180/ss_4ce07ae360b166f0f650e9a895a3b4b7bf15e34f.600x338.jpg?t=1759502961"
    ]
  },
  "sunset-overdrive": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/847370/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/847370/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/847370/ss_bc4e90bd5505c06e70f58ae96b12f6be4835c0eb.600x338.jpg?t=1667851405",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/847370/ss_02db5be67f3a355e70eae25464d0ee3a4c2d0161.600x338.jpg?t=1667851405",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/847370/ss_a075dc8fedb2ef0eae0d797b85b1de00611359fe.600x338.jpg?t=1667851405",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/847370/ss_fdd2c21037567f512f15e85a285e62f94a554ccf.600x338.jpg?t=1667851405"
    ]
  },
  "the-elder-scrolls-iv-oblivion": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/22330/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/22330/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/22330/0000009037.600x338.jpg?t=1745343031",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/22330/0000009038.600x338.jpg?t=1745343031",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/22330/0000009039.600x338.jpg?t=1745343031",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/22330/0000009040.600x338.jpg?t=1745343031"
    ]
  },
  "fallout-3": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/22300/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/22300/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/22300/0000006107.600x338.jpg?t=1732208474",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/22300/0000006108.600x338.jpg?t=1732208474",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/22300/0000006109.600x338.jpg?t=1732208474",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/22300/0000006110.600x338.jpg?t=1732208474"
    ]
  },
  "the-elder-scrolls-v-skyrim": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/489830/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/489830/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/489830/ss_73c1a0bb7e1720c8a1847186c3ddd837d3ca7a8d.600x338.jpg?t=1786648247",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/489830/ss_d64b646612ab1402bdda8e400672aa0dbcb352ea.600x338.jpg?t=1786648247",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/489830/ss_b6bb6f79278505b3f48567f08c21f7a0eb171c68.600x338.jpg?t=1786648247",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/489830/ss_921ccea650df936a0b14ebd5dd4ecc73c1d2a12d.600x338.jpg?t=1786648247"
    ]
  },
  "fallout-4": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/377160/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/377160/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/377160/ss_f7861bd71e6c0c218d8ff69fb1c626aec0d187cf.600x338.jpg?t=1786648137",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/377160/ss_910437ac708aed7c028f6e43a6224c633d086b0a.600x338.jpg?t=1786648137",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/377160/ss_f649b8e57749f380cca225db5074edbb1e06d7f5.600x338.jpg?t=1786648137",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/377160/ss_c310f858e6a7b02ffa21db984afb0dd1b24c1423.600x338.jpg?t=1786648137"
    ]
  },
  "fallout-76": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1151340/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1151340/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1151340/435f03784cc9a2781de9b47fb9b802bcb7023385/ss_435f03784cc9a2781de9b47fb9b802bcb7023385.600x338.jpg?t=1791379859",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1151340/cc32c8ed15c943d8f13808caa3767713d0c59751/ss_cc32c8ed15c943d8f13808caa3767713d0c59751.600x338.jpg?t=1791379859",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1151340/30f3e08ed0236370fd9a69239ee7be7a08c5488e/ss_30f3e08ed0236370fd9a69239ee7be7a08c5488e.600x338.jpg?t=1791379859",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1151340/e7c0a0a2bb635420b7c0094d9a9c9da74de5d84e/ss_e7c0a0a2bb635420b7c0094d9a9c9da74de5d84e.600x338.jpg?t=1791379859"
    ]
  },
  "starfield": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1716740/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1716740/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1716740/ss_4887dc140a637684ddcfca518458668409f946dc.600x338.jpg?t=1786648030",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1716740/ss_b2821283cb140cd5a6289a8160016b6a60d8f96e.600x338.jpg?t=1786648030",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1716740/ss_68f15d580bf91971f637be5e464bc803482d78f7.600x338.jpg?t=1786648030",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1716740/ss_aae99c177004bb5ec653d2fcb65a5d30489ec7b8.600x338.jpg?t=1786648030"
    ]
  },
  "starfield-shattered-space": {
    "cover": "https://store-images.s-microsoft.com/image/apps.4818.14069770394742460.24ecbf87-d7cc-4aa3-b208-d1bb12cb1681.671f16a7-fee8-49fc-b70c-69f7bdc03feb",
    "hero": "https://store-images.s-microsoft.com/image/apps.58318.14069770394742460.24ecbf87-d7cc-4aa3-b208-d1bb12cb1681.05959b4e-1388-40d9-b0c4-feb0d76b0625",
    "shots": [
      "https://store-images.s-microsoft.com/image/apps.45107.14069770394742460.24ecbf87-d7cc-4aa3-b208-d1bb12cb1681.864a6fe0-2de7-4a9d-a9ec-5ac3f5cf08fb"
    ]
  },
  "starfield-terran-armada": {
    "cover": "https://store-images.s-microsoft.com/image/apps.49537.13858324920666521.24499d00-3a24-4b9b-88bc-ee4db591e2fd.819d3dce-9131-4152-8d98-29c86c1cee35",
    "hero": "https://store-images.s-microsoft.com/image/apps.40219.13858324920666521.24499d00-3a24-4b9b-88bc-ee4db591e2fd.dd91cc23-c6cd-4599-a208-203b6d38111c",
    "shots": [
      "https://store-images.s-microsoft.com/image/apps.48985.13858324920666521.2c60d71b-6320-4fb9-8893-95332434dd14.72b2874c-406b-4a1c-b133-90b8dd79f67f"
    ]
  },
  "the-elder-scrolls-iv-oblivion-remastered": {
    "cover": "https://store-images.s-microsoft.com/image/apps.54508.13768907753672648.dcd706bb-ce91-4b3f-9525-10b1d4af8423.ad8946cd-a4cb-4ea2-bbf7-a05b1a4f4126",
    "hero": "https://store-images.s-microsoft.com/image/apps.59365.13768907753672648.dcd706bb-ce91-4b3f-9525-10b1d4af8423.991ee19d-3b4e-40f9-a06e-1af5ffa31cca",
    "shots": [
      "https://store-images.s-microsoft.com/image/apps.47122.13768907753672648.dcd706bb-ce91-4b3f-9525-10b1d4af8423.9c7a873e-551c-4fd5-b7e2-dc9e7fe3e642"
    ]
  },
  "the-witcher": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/20900/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/20900/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/20900/ss_65cf24359fc027e3fed0cc83aa3468ac9721e552.600x338.jpg?t=1749200362",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/20900/ss_b26db23a0b4b4e07a6466c84f009cbdbb13091f7.600x338.jpg?t=1749200362",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/20900/ss_d7ba4953579962c88961cfd4dcd458f8b0b48424.600x338.jpg?t=1749200362",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/20900/ss_382f8f6e8bb2f0f5e3264d2096b643adb859bc48.600x338.jpg?t=1749200362"
    ]
  },
  "the-witcher-2-assassins-of-kings": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/20920/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/20920/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/20920/ss_50472c40c90b4771382458f8e1c691793c63e1b0.600x338.jpg?t=1761657279",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/20920/ss_2bce7b672342632a75cb9a6d225fa0b1d04455d8.600x338.jpg?t=1761657279",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/20920/ss_ba02b1f94ba86e0cac366f72d8aa88a42f0f1e54.600x338.jpg?t=1761657279",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/20920/ss_7c0dc423f1b2c7217f8ce4b7a84c2a444ef61010.600x338.jpg?t=1761657279"
    ]
  },
  "the-witcher-3-wild-hunt": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/292030/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/292030/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/f7f564ecedd09b3e503b071a637aeefdedbeedd8/ss_f7f564ecedd09b3e503b071a637aeefdedbeedd8.600x338.jpg?t=1790845156",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/0a38e4d0d57f15934772dbe09b322d08132d5518/ss_0a38e4d0d57f15934772dbe09b322d08132d5518.600x338.jpg?t=1790845156",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/19c03c2b997d3a393fc629fd42f55ddb4a3d8dd0/ss_19c03c2b997d3a393fc629fd42f55ddb4a3d8dd0.600x338.jpg?t=1790845156",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/3a3f430982cc3bccac1633d3ea60a30bf3d1ae9e/ss_3a3f430982cc3bccac1633d3ea60a30bf3d1ae9e.600x338.jpg?t=1790845156"
    ]
  },
  "gwent-the-witcher-card-game": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1284410/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1284410/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1284410/ss_fd667c9c685235f8c018c2f518933d754838d19a.600x338.jpg?t=1749200860",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1284410/ss_7698c5df9f72aca36dbca0f1b63eb29488f608e2.600x338.jpg?t=1749200860",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1284410/ss_d0fd9bf653bf706856ecddb26af023932e0b74fd.600x338.jpg?t=1749200860",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1284410/ss_2d17cc665fbab97cc96f43bead1a13ef73d3bb5b.600x338.jpg?t=1749200860"
    ]
  },
  "thronebreaker-the-witcher-tales": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/973760/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/973760/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/973760/ss_55a85f7cae6d47b0ec1919199a9e414388061b84.600x338.jpg?t=1761829221",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/973760/ss_a1990d51e2d251bb91d83d27df96e04f635528d4.600x338.jpg?t=1761829221",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/973760/ss_4680bc9ec2acc851140a073c06749aa7e3d64329.600x338.jpg?t=1761829221",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/973760/ss_564696b758aeca2fd0f30d986a87e84ccfd33354.600x338.jpg?t=1761829221"
    ]
  },
  "cyberpunk-2077": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1091500/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1091500/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/ss_2f649b68d579bf87011487d29bc4ccbfdd97d34f.600x338.jpg?t=1792682505",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/900f9bda156599fcd235f08ffb64667f9baa1afe/ss_900f9bda156599fcd235f08ffb64667f9baa1afe.600x338.jpg?t=1792682505",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/f678ed77c2fe7060ac9c64e32e1472e3ec3ab7dc/ss_f678ed77c2fe7060ac9c64e32e1472e3ec3ab7dc.600x338.jpg?t=1792682505",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/0ed9487e305983d60646ba163a3d8970efb6b347/ss_0ed9487e305983d60646ba163a3d8970efb6b347.600x338.jpg?t=1792682505"
    ]
  },
  "cyberpunk-2077-phantom-liberty": {
    "cover": "https://store-images.s-microsoft.com/image/apps.63567.13687136405930807.a178e713-8574-42ad-906f-96bc60c0a3a5.69bfb6ec-cbfb-45cc-9216-22e8f1aa9078",
    "hero": "https://store-images.s-microsoft.com/image/apps.11643.13687136405930807.a178e713-8574-42ad-906f-96bc60c0a3a5.191e52b2-bfff-4cd2-bfd3-58cbcf60ace1",
    "shots": [
      "https://store-images.s-microsoft.com/image/apps.39092.13687136405930807.a178e713-8574-42ad-906f-96bc60c0a3a5.d54656dd-7c8d-449d-a214-ae191bdda64a"
    ]
  },
  "dark-souls": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/211420/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/211420/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/211420/ss_5efe46f2e2c65040f529a0d0e7069d6b8bb8e175.600x338.jpg?t=1721682669",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/211420/ss_c34cdf130b9ac71c99196007d1e78c05305652b9.600x338.jpg?t=1721682669",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/211420/ss_99a0f2e9c5d609f281e9bb765d27c84069081ee6.600x338.jpg?t=1721682669",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/211420/ss_3f449f939324f6de99b4f1a2cd0339c0788554ca.600x338.jpg?t=1721682669"
    ]
  },
  "dark-souls-ii": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/236430/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/236430/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/236430/ss_811a32f3abdf906cce50e204e849880e71583740.600x338.jpg?t=1726158600",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/236430/ss_abbbb6c1a1878f591e6a895a17a1870c62380161.600x338.jpg?t=1726158600",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/236430/ss_821ac8a59caa024e75c49087947efbd71a82b237.600x338.jpg?t=1726158600",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/236430/ss_0429fae1aa460aa56061190bcaa0592169fca2a4.600x338.jpg?t=1726158600"
    ]
  },
  "dark-souls-iii": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/374320/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/374320/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/374320/ss_5efd318b85a3917d1c6e717f4cb813b47547cd6f.600x338.jpg?t=1748630784",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/374320/ss_1c0fa39091901496d77cf4cecfea4ffb056d6452.600x338.jpg?t=1748630784",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/374320/ss_1318a04ef11d87f38aebe6d47a96124f8f888ca8.600x338.jpg?t=1748630784",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/374320/ss_61524dee9ebf72d462638f21adbbbea4c93d791d.600x338.jpg?t=1748630784"
    ]
  },
  "sekiro-shadows-die-twice": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/814380/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/814380/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/814380/ss_0f7b0f8ed9ffc49aba26f9328caa9a1d59ad60f0.600x338.jpg?t=1762888662",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/814380/ss_2685dd844a2a523b6c7ec207d46a538db6a908cd.600x338.jpg?t=1762888662",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/814380/ss_15f0e9982621aed44900215ad283811af0779b1d.600x338.jpg?t=1762888662",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/814380/ss_1e6f5540866a5564d65df915c22fe1e57e336a6f.600x338.jpg?t=1762888662"
    ]
  },
  "elden-ring": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1245620/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1245620/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_943bf6fe62352757d9070c1d33e50b92fe8539f1.600x338.jpg?t=1790290043",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_dcdac9e4b26ac0ee5248bfd2967d764fd00cdb42.600x338.jpg?t=1790290043",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_3c41384a24d86dddd58a8f61db77f9dc0bfda8b5.600x338.jpg?t=1790290043",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_e0316c76f8197405c1312d072b84331dd735d60b.600x338.jpg?t=1790290043"
    ]
  },
  "armored-core-vi-fires-of-rubicon": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1888160/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1888160/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1888160/ss_549f55589c10866bc31243d277324e31ad155b29.600x338.jpg?t=1748630736",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1888160/ss_dcd98899647b45246cfb296aa5a3b40b2ae87e9e.600x338.jpg?t=1748630736",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1888160/ss_c92110c39a9c64376af5e8da31a0e6ffa9747334.600x338.jpg?t=1748630736",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1888160/ss_6648f7e39998ae173b2271c6a325d4295e6db785.600x338.jpg?t=1748630736"
    ]
  },
  "elden-ring-nightreign": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/2622380/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/2622380/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2622380/ss_0b9594934db8a1457c915e200f9d0d9b447a3df4.600x338.jpg?t=1791488960",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2622380/ss_1deefb0b7ea597f4227777239910b4990aa0cc77.600x338.jpg?t=1791488960",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2622380/ss_802cd66236d951fba204fb9980e2c0c9213a264c.600x338.jpg?t=1791488960",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2622380/ss_b3ed8ab522f5965e46bc7c090cad9d018f937ae2.600x338.jpg?t=1791488960"
    ]
  },
  "the-last-of-us-part-i": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1888930/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1888930/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1888930/ss_3f1805ecddafacee7f61f87cb8e4624435a83ee3.600x338.jpg?t=1750959031",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1888930/ss_89fffc2857dcae29dee2a09f1be33d745610e19d.600x338.jpg?t=1750959031",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1888930/ss_8cd55ab975b2e47f4d4d9a0da4ae6948040ef807.600x338.jpg?t=1750959031",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1888930/ss_f4829000d3677a9b5b2f234482a7deff12b31ac9.600x338.jpg?t=1750959031"
    ]
  },
  "the-last-of-us-part-ii-remastered": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/2531310/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/2531310/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2531310/0597b93e5e3d50cf6bd64bc8814386cd65f03410/ss_0597b93e5e3d50cf6bd64bc8814386cd65f03410.600x338.jpg?t=1750959180",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2531310/aa4fa649806500d3403afb0612f03ec1a6283463/ss_aa4fa649806500d3403afb0612f03ec1a6283463.600x338.jpg?t=1750959180",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2531310/ebd2126cf786cea9a0c245fe386b7343e368be53/ss_ebd2126cf786cea9a0c245fe386b7343e368be53.600x338.jpg?t=1750959180",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2531310/96a6281cea2e9b76b56af8a13e7cb2b59efd8b5c/ss_96a6281cea2e9b76b56af8a13e7cb2b59efd8b5c.600x338.jpg?t=1750959180"
    ]
  },
  "titanfall-2": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1237970/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1237970/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1237970/ss_d5c13576c0ab4e6ca93b51aa39aa74271672e75f.600x338.jpg?t=1779987598",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1237970/ss_9ed56a85aef47554156999dfbd4091d225da2a47.600x338.jpg?t=1779987598",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1237970/ss_f4a8464ce43962b76fa6f2156b341eee28ad6494.600x338.jpg?t=1779987598",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1237970/ss_9e89b335e17df4e5049ffd30a558ddf50a8e36af.600x338.jpg?t=1779987598"
    ]
  },
  "apex-legends": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1172470/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1172470/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172470/3fc2dfcf0e8d7d7202a3ca32ae26c7afaec723e2/ss_3fc2dfcf0e8d7d7202a3ca32ae26c7afaec723e2.600x338.jpg?t=1790164440",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172470/d64ce54903a3ba6429c6e3189ad746a7db70ee3e/ss_d64ce54903a3ba6429c6e3189ad746a7db70ee3e.600x338.jpg?t=1790164440",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172470/6593905f527d4b1bf01b0bb148b9c9a39616a2e4/ss_6593905f527d4b1bf01b0bb148b9c9a39616a2e4.600x338.jpg?t=1790164440",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172470/d8a07de4444fb8f43ad19c7aa9e3fa8e26eb94d6/ss_d8a07de4444fb8f43ad19c7aa9e3fa8e26eb94d6.600x338.jpg?t=1790164440"
    ]
  },
  "star-wars-jedi-fallen-order": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1172380/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1172380/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172380/ss_695a5724e306269d81ca0118d86308a170c9e913.600x338.jpg?t=1788256986",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172380/ss_cfad9481db1a3b68fb5fcb2298cfc74bcb6a469e.600x338.jpg?t=1788256986",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172380/ss_763dcc7434f072d6fdbb9037b4d37f4474e29d9b.600x338.jpg?t=1788256986",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172380/ss_045d78dba983384cf8282e617e7ba04e40a9e2e9.600x338.jpg?t=1788256986"
    ]
  },
  "star-wars-jedi-survivor": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/1774580/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/1774580/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1774580/ss_e589d6bb347c13f7226f0b294fd12880ced8d171.600x338.jpg?t=1788257050",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1774580/ss_6f2e72d773e4280f3a4860c7fb1d62e72932a9b0.600x338.jpg?t=1788257050",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1774580/ss_f14055548a6c51171036ebb3d00ddf5c97e5bd05.600x338.jpg?t=1788257050",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1774580/ss_bb84b8cbf9294c6166819c3d3328c4efbdb9d46c.600x338.jpg?t=1788257050"
    ]
  },
  "assassins-creed-freedom-cry": {
    "cover": "https://store-images.s-microsoft.com/image/apps.7727.13835743921958196.919cf96f-cd68-462e-b183-64db65d16eea.6e3092dc-0240-49dc-ac36-15982fefaca2",
    "hero": "https://store-images.s-microsoft.com/image/apps.39067.13835743921958196.919cf96f-cd68-462e-b183-64db65d16eea.e98682dc-84ca-4c83-aea9-9760d7425f40",
    "shots": [
      "https://store-images.s-microsoft.com/image/apps.16285.13835743921958196.919cf96f-cd68-462e-b183-64db65d16eea.b55eaa4d-1ee5-4a70-b635-8f725fd5cefc"
    ]
  },
  "assassins-creed-syndicate": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/368500/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/368500/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/368500/ss_349dc173bd543fddd7b667253e3429e9565fe098.600x338.jpg?t=1786632690",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/368500/ss_11432237c45e225db89965fed88fa56cd02b0072.600x338.jpg?t=1786632690",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/368500/ss_80c48aa2d827a9864180db0169413046bddb2035.600x338.jpg?t=1786632690",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/368500/ss_851199df5f2f2d44b4a8125e854af27d6204c1b6.600x338.jpg?t=1786632690"
    ]
  },
  "assassins-creed-odyssey": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/812140/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/812140/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/812140/ss_0ef33c0f230da6ebac94f5959f0e0a8bbc48cf8a.600x338.jpg?t=1792778552",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/812140/ss_3f8f4a09fb1d69648a8c20aae19ca2924ba275bd.600x338.jpg?t=1792778552",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/812140/ss_6dc9f95cfb6d264c3535b53ce08f36ee07066550.600x338.jpg?t=1792778552",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/812140/ss_458b7cc7392b6fd073bbd679868fd486013cb474.600x338.jpg?t=1792778552"
    ]
  },
  "immortals-fenyx-rising": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/2221920/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/2221920/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2221920/ss_daf49fac61e819a694723ebe4569a61f93ba098f.600x338.jpg?t=1778099749",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2221920/ss_05ac502dd26feb5f3ae138e7a9f0ad83bcd380e8.600x338.jpg?t=1778099749",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2221920/ss_5aee72d054c2b1e82803de174a4d486b08c9894d.600x338.jpg?t=1778099749",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2221920/ss_c5b6cd556904b521b201b62988902ef7d5904b56.600x338.jpg?t=1778099749"
    ]
  },
  "assassins-creed-shadows": {
    "cover": "https://cdn.akamai.steamstatic.com/steam/apps/3159330/library_600x900.jpg",
    "hero": "https://cdn.akamai.steamstatic.com/steam/apps/3159330/header.jpg",
    "shots": [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3159330/7257f31bb96b01f5b596ae5e0fa714319e43d64a/ss_7257f31bb96b01f5b596ae5e0fa714319e43d64a.600x338.jpg?t=1792778493",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3159330/86653e3e54574cb65155452fa6657b7214a8d877/ss_86653e3e54574cb65155452fa6657b7214a8d877.600x338.jpg?t=1792778493",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3159330/dbadf23ede7af4684012bab610ffb52f33fdb9e2/ss_dbadf23ede7af4684012bab610ffb52f33fdb9e2.600x338.jpg?t=1792778493",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3159330/c6b98b5978b0054173b38d5700dc3c9681d0513c/ss_c6b98b5978b0054173b38d5700dc3c9681d0513c.600x338.jpg?t=1792778493"
    ]
  },
  "anthem": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP0006/CUSA05364_00/gjCgeoTXj3tkivbFKYMUbtC8ZRLgosSS.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP0006/CUSA05364_00/XLyvWbimZPeoyNxWzVkXjAlMGiLEGyqy.jpg",
    shots: [],
    fit: "contain",
  },
  "bloodborne": {
    cover: "https://vulcan.dl.playstation.net/img/rnd/202011/0713/WSZqsrnejjt85wYmUqeBQvMQ.png",
    hero: "https://vulcan.dl.playstation.net/img/rnd/202010/2614/DbHk1vfm0crso6MJZevAqfLA.png",
    shots: [],
    fit: "contain",
  },
  "deracine": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/CUSA11919_00/uOToqcl1Mnu6JV5YY1sGW7n0bDPmtszC.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/CUSA11919_00/KkneezbNkL2oGQ3WxbyIfk9heEt0GbOU.jpg",
    shots: [],
    fit: "contain",
  },
  "elden-ring-shadow-of-the-erdtree": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2778580/hero_capsule.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2778580/header.jpg",
    shots: [],
  },
  "the-duskbloods": {
    // The Nintendo store image went dead (Dec 2026); IGDB's cover is the stable source.
    cover: "https://images.igdb.com/igdb/image/upload/t_cover_big_2x/cocqn8.jpg",
    hero: "https://images.igdb.com/igdb/image/upload/t_cover_big_2x/cocqn8.jpg",
    shots: [],
  },
  "resistance-fall-of-man": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/BCUS98107_00/ERuazwXxlBmqIYsGhMVoVYXQrwwyXFdR.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/BCUS98107_00/ERuazwXxlBmqIYsGhMVoVYXQrwwyXFdR.png",
    shots: [],
    fit: "contain",
  },
  "resistance-2": {
    cover: "https://vulcan.dl.playstation.net/img/cfn/11307GP8yWvIOWGSLAiYEGYJhdkaaUkYjWkRBi2H0XJvRC6c7bQVhtOBvYkuu-0MqinRJs_Bt5QB9GdmnEgiuNttiIQ5hsqa.png",
    hero: "https://vulcan.dl.playstation.net/img/cfn/11307GP8yWvIOWGSLAiYEGYJhdkaaUkYjWkRBi2H0XJvRC6c7bQVhtOBvYkuu-0MqinRJs_Bt5QB9GdmnEgiuNttiIQ5hsqa.png",
    shots: [],
    fit: "contain",
  },
  "ratchet-and-clank-future-tools-of-destruction": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80965_00/AIwcPVxMHDdZEyWNSqVauyJJnpWPKWBQ.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80965_00/AIwcPVxMHDdZEyWNSqVauyJJnpWPKWBQ.png",
    shots: [],
    fit: "contain",
  },
  "ratchet-and-clank-future-a-crack-in-time": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80966_00/CWcVGqVPAnDjbHevlOjIFbdGykLfPVAx.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80966_00/CWcVGqVPAnDjbHevlOjIFbdGykLfPVAx.png",
    shots: [],
    fit: "contain",
  },
  "fuse": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP0006/NPUB30874_00/EXPqO59stV7IaPVyk9TX3qhrhjtsnCtN.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP0006/NPUB30874_00/EXPqO59stV7IaPVyk9TX3qhrhjtsnCtN.png",
    shots: [],
    fit: "contain",
  },
  "ratchet-and-clank-2016": {
    cover: "https://image.api.playstation.com/cdn/UP9000/CUSA01047_00/XUMI7tohtY97NG57Aj6UAvrYKxFA9e2C.png",
    hero: "https://image.api.playstation.com/cdn/UP9000/CUSA01047_00/XUMI7tohtY97NG57Aj6UAvrYKxFA9e2C.png",
    shots: [],
    fit: "contain",
  },
  "marvels-wolverine": {
    cover: "https://image.api.playstation.com/vulcan/ap/rnd/202605/2215/a69481c5fa50fe19f42896d84fb7cbf37ab8646801a93322.png",
    hero: "https://image.api.playstation.com/vulcan/ap/rnd/202605/2215/a69481c5fa50fe19f42896d84fb7cbf37ab8646801a93322.png",
    shots: [],
    fit: "contain",
  },
  "uncharted-drakes-fortune": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80697_00/DKPySGhbDOqGgbwyzyVeLPdFHPkUhsVh.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80697_00/IWEcdeQKBqhXYXVvkYWZxWNYWsntdzXo.png",
    shots: [],
    fit: "contain",
  },
  "uncharted-2-among-thieves": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80698_00/sTLstmCeucmHnoftdKHkFvlnCdwvkWmz.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80698_00/sTLstmCeucmHnoftdKHkFvlnCdwvkWmz.png",
    shots: [],
    fit: "contain",
  },
  "uncharted-3-drakes-deception": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/BCUS98233_00/WdYnbWlREYZVphDBqfqmtuFWlahxRPcW.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/BCUS98233_00/QGmFrVeVKVZWkAXJLORGdtbiLPEchnHd.png",
    shots: [],
    fit: "contain",
  },
  "the-last-of-us": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80960_00/DMKDHAiFIBFcpsSAPvMuAzpSvIQfobxd.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80960_00/gmaPaCdCWogKsbmQdIWVjEFrLFOgjBMR.png",
    shots: [],
    fit: "contain",
  },
  "uncharted-4-a-thiefs-end": {
    cover: "https://vulcan.dl.playstation.net/img/rnd/202011/1018/SGqMZHd7WWmN4XIcLfYMxJsc.png",
    hero: "https://vulcan.dl.playstation.net/img/rnd/202010/2620/jao0V50wc3Od4AOHMDmnhOtp.png",
    shots: [],
    fit: "contain",
  },
  "uncharted-the-lost-legacy": {
    cover: "https://vulcan.dl.playstation.net/img/rnd/202010/2813/h9Xc7ZhCEGUcS05YvpEcNT0D.png",
    hero: "https://vulcan.dl.playstation.net/img/rnd/202010/3018/IXVLZS52ZK7b8xzAJZXqrlSn.png",
    shots: [],
    fit: "contain",
  },
  "the-last-of-us-part-ii": {
    cover: "https://vulcan.dl.playstation.net/img/rnd/202010/2618/w48z6bzefZPrRcJHc7L8SO66.png",
    hero: "https://vulcan.dl.playstation.net/img/rnd/202010/2618/5c1dtDljgLbrTf7V9SYFc4D0.png",
    shots: [],
    fit: "contain",
  },
  "intergalactic-the-heretic-prophet": {
    cover: "https://gmedia.playstation.com/is/image/SIEPDC/Intergalactic-keyart-01-en-13dec24?$facebook$",
    hero: "https://gmedia.playstation.com/is/image/SIEPDC/Intergalactic-keyart-01-en-13dec24?$facebook$",
    shots: [],
    fit: "contain",
  },
  "the-witcher-4": {
    cover: "https://public.cdn.cdpr.app/thewitcher/website/home/og-image/en.png",
    hero: "https://public.cdn.cdpr.app/thewitcher/website/home/og-image/en.png",
    shots: [],
    fit: "contain",
  },
  "the-witcher-3-songs-of-the-past": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5006530/021761d42f572fca3e2655f4b3245531baca78cf/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5006530/021761d42f572fca3e2655f4b3245531baca78cf/header.jpg",
    shots: [],
    fit: "contain",
  },
  "star-wars-zero-company": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2075800/library_hero.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2075800/library_hero.jpg",
    shots: [],
    fit: "contain",
  },
  "grand-theft-auto-online": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202202/2816/mYn2ETBKFct26V9mJnZi4aSS.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202202/2816/mYn2ETBKFct26V9mJnZi4aSS.png",
    shots: [],
    fit: "contain",
  },
  "grand-theft-auto-vi": {
    cover: "https://images.igdb.com/igdb/image/upload/t_cover_big_2x/cocv1v.jpg",
    hero: "https://www.rockstargames.com/VI/_next/static/media/meta.0t8ty~nlmxq2s.jpg?qXOoWo7_YJjVLK9jY_b4F",
    shots: [
      "https://store-images.s-microsoft.com/image/apps.25809.14542422611289128.2df5f2de-8c5b-4180-adca-60031b66133a.d99a5c5c-f12e-4bda-b529-1a4eab1b5093?w=1920",
      "https://store-images.s-microsoft.com/image/apps.50264.14542422611289128.2df5f2de-8c5b-4180-adca-60031b66133a.1d964ed6-7f23-4079-99d0-f2bdc2620e29?w=1920",
      "https://store-images.s-microsoft.com/image/apps.27413.14542422611289128.2df5f2de-8c5b-4180-adca-60031b66133a.f1dc97fd-1aa1-445b-968a-30cfe0e83a73?w=1920",
    ],
    fit: "contain",
  },
  "sly-2-band-of-thieves": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202411/2223/2d0de79f1e0c17248e5576e19bdd24790f9375092bf95ca7.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202412/1123/0f5eb2dc37dd5e7d3bd110806a22cb14e5ca23de9cc9fd8d.png",
    shots: [],
    fit: "contain",
  },
  "sly-3-honor-among-thieves": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202411/2222/c09db2bb2c0ca50871c60712c131cebc9c3aa96ea2c1e413.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202411/2223/6c9c57cf1515ee711619a4002234fe6035dc5f6641e2e6a5.png",
    shots: [],
    fit: "contain",
  },
  "infamous-2": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80638_00/iKPyshHLRqxIlVILwoiveiKvoNEDtpSV.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80638_00/rhFPhWfjEaKDZkRMnzybbgDnBcHmhcvR.png",
    shots: [],
    fit: "contain",
  },
  "infamous-second-son": {
    cover: "https://vulcan.dl.playstation.net/img/rnd/202011/0700/enLAr4eVGBxWjrHh5nLTUSnn.png",
    hero: "https://vulcan.dl.playstation.net/img/rnd/202010/2821/Gin3wTu4qFXr2mZK8LCmevoq.png",
    shots: [],
    fit: "contain",
  },
  "infamous-first-light": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/CUSA00575_00/ckxb96CizzzMlK4MQ9RCRSzinkHx3QfW.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/CUSA00575_00/ckxb96CizzzMlK4MQ9RCRSzinkHx3QfW.png",
    shots: [],
    fit: "contain",
  },
  "ghost-of-yotei": {
    cover: "https://image.api.playstation.com/vulcan/ap/rnd/202607/2723/890df32c227f619c5bd80e9f34ba2be53d0fea4b1615adee.png",
    hero: "https://image.api.playstation.com/vulcan/ap/rnd/202607/2723/890df32c227f619c5bd80e9f34ba2be53d0fea4b1615adee.png",
    shots: [],
    fit: "contain",
  },
  "rainbow-six-mobile": {
    cover: "https://staticctf.ubisoft.com/J3yJr34U2pZ2Ieem48Dwy9uqj5PNUQTn/72GjUQubvkm7i7afhmsEXd/d665213a90b3aef5f0e59458e3a78468/r6m_pagemeta_logo_nov24.jpg",
    hero: "https://staticctf.ubisoft.com/J3yJr34U2pZ2Ieem48Dwy9uqj5PNUQTn/72GjUQubvkm7i7afhmsEXd/d665213a90b3aef5f0e59458e3a78468/r6m_pagemeta_logo_nov24.jpg",
    shots: [],
    fit: "contain",
  },
  "alan-wake": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/108710/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/108710/header.jpg",
    shots: [],
  },
  "alan-wake-2": {
    cover: "https://store-images.s-microsoft.com/image/apps.10157.14335040691238971.69596c0b-00e0-49eb-a6ce-2535ef602b5e.c4d68cfb-c7f0-4e34-97ec-a9b9bf823225",
    hero: "https://store-images.s-microsoft.com/image/apps.10157.14335040691238971.69596c0b-00e0-49eb-a6ce-2535ef602b5e.c4d68cfb-c7f0-4e34-97ec-a9b9bf823225",
    shots: [],
    fit: "contain",
  },
  "alan-wake-remastered": {
    cover: "https://store-images.s-microsoft.com/image/apps.40853.13664496976908034.5ac85762-1269-4eaf-89c5-a7846817f32b.447347cc-a936-44da-8a5b-4ae0ee9448c8",
    hero: "https://store-images.s-microsoft.com/image/apps.40853.13664496976908034.5ac85762-1269-4eaf-89c5-a7846817f32b.447347cc-a936-44da-8a5b-4ae0ee9448c8",
    shots: [],
    fit: "contain",
  },
  "arx-fatalis": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1700/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1700/header.jpg",
    shots: [],
  },
  "baldurs-gate-3": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1086940/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1086940/header.jpg",
    shots: [],
  },
  "batman-arkham-asylum": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/35140/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/35140/header.jpg",
    shots: [],
  },
  "batman-arkham-city": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/200260/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/200260/header.jpg",
    shots: [],
  },
  "batman-arkham-knight": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/208650/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/208650/header.jpg",
    shots: [],
  },
  "battlefield-1": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1238840/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1238840/header.jpg",
    shots: [],
  },
  "battlefield-2042": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1517290/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1517290/header.jpg",
    shots: [],
  },
  "battlefield-3": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1238820/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1238820/header.jpg",
    shots: [],
  },
  "battlefield-4": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1238860/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1238860/header.jpg",
    shots: [],
  },
  "battlefield-6": {
    // Steam's unhashed library/header paths return a gray placeholder for this app.
    cover: "https://images.igdb.com/igdb/image/upload/t_cover_big_2x/coa5zt.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2807960/c12d12ce3c7d217398d3fcad77427bfc9d57c570/header.jpg",
    shots: [],
  },
  "battlefield-bad-company-2": {
    cover: "https://store-images.s-microsoft.com/image/apps.32661.64292618700215736.4ae11de4-092f-47e5-98b6-e9ce30b1cd41.d40953de-a4f8-44fa-a0f8-3a7298813c11",
    hero: "https://store-images.s-microsoft.com/image/apps.32661.64292618700215736.4ae11de4-092f-47e5-98b6-e9ce30b1cd41.d40953de-a4f8-44fa-a0f8-3a7298813c11",
    shots: [],
    fit: "contain",
  },
  "battlefield-v": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1238810/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1238810/header.jpg",
    shots: [],
  },
  "beyond-divinity": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/219760/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/219760/header.jpg",
    shots: [],
  },
  "call-of-duty-black-ops": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/42700/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/42700/header.jpg",
    shots: [],
  },
  "call-of-duty-black-ops-cold-war": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1985810/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1985810/header.jpg",
    shots: [],
  },
  "call-of-duty-black-ops-ii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/202970/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/202970/header.jpg",
    shots: [],
  },
  "call-of-duty-black-ops-iii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/311210/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/311210/header.jpg",
    shots: [],
  },
  "call-of-duty-world-at-war": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/10090/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/10090/header.jpg",
    shots: [],
  },
  "control": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/870780/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/870780/header.jpg",
    shots: [],
  },
  "dark-messiah-of-might-and-magic": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2100/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2100/header.jpg",
    shots: [],
  },
  "deathloop": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1252330/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1252330/header.jpg",
    shots: [],
  },
  "devil-may-cry-5": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/601150/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/601150/header.jpg",
    shots: [],
  },
  "diablo-iii": {
    cover: "https://store-images.s-microsoft.com/image/apps.62277.64140138686919815.d9e5eb6a-300a-42c9-ad36-95f5a7005152.d8c5241a-b674-488a-8d5e-1b2c0723ce6d",
    hero: "https://store-images.s-microsoft.com/image/apps.62277.64140138686919815.d9e5eb6a-300a-42c9-ad36-95f5a7005152.d8c5241a-b674-488a-8d5e-1b2c0723ce6d",
    shots: [],
    fit: "contain",
  },
  "diablo-immortal": {
    cover: "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt47deaa9e2be4b752/6a1f4beaeb54a6907d694fb8/DI_Warlock_OG-Image@2x_enUS.jpg",
    hero: "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt47deaa9e2be4b752/6a1f4beaeb54a6907d694fb8/DI_Warlock_OG-Image@2x_enUS.jpg",
    shots: [],
    fit: "contain",
  },
  "diablo-iv": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2344520/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2344520/header.jpg",
    shots: [],
  },
  "diablo-iv-lord-of-hatred": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3958690/ed42807ae3e567f2795a880184c77832d6e332e3/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3958690/ed42807ae3e567f2795a880184c77832d6e332e3/header.jpg",
    shots: [],
    fit: "contain",
  },
  "diablo-iv-vessel-of-hatred": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/3043530/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/3043530/header.jpg",
    shots: [],
    fit: "contain",
  },
  "dishonored": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/205100/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/205100/header.jpg",
    shots: [],
  },
  "dishonored-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/403640/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/403640/header.jpg",
    shots: [],
  },
  "dishonored-death-of-the-outsider": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/614570/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/614570/header.jpg",
    shots: [],
  },
  "divine-divinity": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/214170/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/214170/header.jpg",
    shots: [],
  },
  "divinity-dragon-commander": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/243950/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/243950/header.jpg",
    shots: [],
  },
  "divinity-original-sin": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/373420/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/373420/header.jpg",
    shots: [],
  },
  "divinity-original-sin-ii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/435150/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/435150/header.jpg",
    shots: [],
  },
  "dragons-dogma-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2054970/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2054970/header.jpg",
    shots: [],
  },
  "fbc-firebreak": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2272540/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2272540/header.jpg",
    shots: [],
  },
  "gauntlet": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/258970/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/258970/header.jpg",
    shots: [],
    fit: "contain",
  },
  "god-of-war-2018": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1593500/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1593500/header.jpg",
    shots: [],
  },
  "god-of-war-ragnarok": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2322010/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2322010/header.jpg",
    shots: [],
  },
  "god-of-war-ragnarok-2024": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2322010/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2322010/header.jpg",
    shots: [],
  },
  "helldivers": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/394510/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/394510/header.jpg",
    shots: [],
  },
  "helldivers-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/553850/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/553850/header.jpg",
    shots: [],
  },
  "hearthstone": {
    cover: "https://blz-contentstack-images.akamaized.net/v3/assets/bltc965041283bac56c/blt2a00940d7f28339b/64bea585e26c5443e04bc2a4/Masthead.png",
    hero: "https://blz-contentstack-images.akamaized.net/v3/assets/bltc965041283bac56c/blt2a00940d7f28339b/64bea585e26c5443e04bc2a4/Masthead.png",
    shots: [],
    fit: "contain",
  },
  "heroes-of-the-storm": {
    cover: "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt8c01f980b76eb350/67ce291560fcdc2c6cfed487/og_image.webp",
    hero: "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt8c01f980b76eb350/67ce291560fcdc2c6cfed487/og_image.webp",
    shots: [],
    fit: "contain",
  },
  "horizon-zero-dawn": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1151640/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1151640/header.jpg",
    shots: [],
  },
  "horizon-zero-dawn-remastered": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2561580/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2561580/header.jpg",
    shots: [],
  },
  "magicka": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/42910/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/42910/header.jpg",
    shots: [],
  },
  "max-payne-2-the-fall-of-max-payne": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/12150/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/12150/header.jpg",
    shots: [],
  },
  "monster-hunter-wilds": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2246340/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2246340/header.jpg",
    shots: [],
  },
  "monster-hunter-world": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/582010/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/582010/header.jpg",
    shots: [],
  },
  "onimusha-way-of-the-sword": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2638890/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2638890/header.jpg",
    shots: [],
  },
  "overwatch-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2357570/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2357570/header.jpg",
    shots: [],
  },
  "prey": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/480490/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/480490/header.jpg",
    shots: [],
  },
  "quantum-break": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/474960/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/474960/header.jpg",
    shots: [],
  },
  "redfall": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1294810/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1294810/header.jpg",
    shots: [],
  },
  "resident-evil-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/883710/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/883710/header.jpg",
    shots: [],
  },
  "resident-evil-4": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2050650/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2050650/header.jpg",
    shots: [],
  },
  "resident-evil-5": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/21690/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/21690/header.jpg",
    shots: [],
  },
  "resident-evil-6": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/221040/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/221040/header.jpg",
    shots: [],
  },
  "resident-evil-7-biohazard": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/418370/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/418370/header.jpg",
    shots: [],
  },
  "resident-evil-requiem": {
    cover: "https://store-images.s-microsoft.com/image/apps.51100.14157056169306105.30ae0432-c36b-42e7-9bbb-f85189243ca3.3ba57eb6-409d-4edf-a082-75377841a35f",
    hero: "https://store-images.s-microsoft.com/image/apps.51100.14157056169306105.30ae0432-c36b-42e7-9bbb-f85189243ca3.3ba57eb6-409d-4edf-a082-75377841a35f",
    shots: [],
    fit: "contain",
  },
  "star-wars-battlefront-ii": {
    cover: "https://store-images.s-microsoft.com/image/apps.26709.68153237703585361.0e9ed8c6-014c-46b9-a70c-d7521de52007.4bef396d-b695-4c1b-9b0e-f177ca35a300",
    hero: "https://store-images.s-microsoft.com/image/apps.26709.68153237703585361.0e9ed8c6-014c-46b9-a70c-d7521de52007.4bef396d-b695-4c1b-9b0e-f177ca35a300",
    shots: [],
    fit: "contain",
  },
  "star-wars-outlaws": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2842040/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2842040/header.jpg",
    shots: [],
  },
  "starcraft": {
    cover: "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt9cbae43d0642e6ba/6a9b42028102310ecb81e0e3/OG_Image.png",
    hero: "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt9cbae43d0642e6ba/6a9b42028102310ecb81e0e3/OG_Image.png",
    shots: [],
    fit: "contain",
  },
  "starcraft-ii-wings-of-liberty": {
    cover: "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/bltbe2068a317e02d9f/6966bac0fb2fd910dbda4a26/og_image.webp",
    hero: "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/bltbe2068a317e02d9f/6966bac0fb2fd910dbda4a26/og_image.webp",
    shots: [],
    fit: "contain",
  },
  "street-fighter-6": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1364780/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1364780/header.jpg",
    shots: [],
  },
  "street-fighter-v": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/310950/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/310950/header.jpg",
    shots: [],
  },
  "suicide-squad-kill-the-justice-league": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/315210/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/315210/header.jpg",
    shots: [],
  },
  "tom-clancys-the-division": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/365590/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/365590/header.jpg",
    shots: [],
  },
  "tom-clancys-the-division-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2221490/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2221490/header.jpg",
    shots: [],
  },
  "warcraft-iii-reforged": {
    cover: "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt806d59ff0b4e0508/6aa88158ad9209ba7f5629ef/rebirth_og.png",
    hero: "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt806d59ff0b4e0508/6aa88158ad9209ba7f5629ef/rebirth_og.png",
    shots: [],
    fit: "contain",
  },
  "world-of-warcraft-midnight": {
    cover: "https://blz-contentstack-images.akamaized.net/v3/assets/blt3452e3b114fab0cd/blt1ddc0a3afb84edd7/68954c39d4551600a01680be/Opengraph_Snacks_ENUS.jpg",
    hero: "https://blz-contentstack-images.akamaized.net/v3/assets/blt3452e3b114fab0cd/blt1ddc0a3afb84edd7/68954c39d4551600a01680be/Opengraph_Snacks_ENUS.jpg",
    shots: [],
    fit: "contain",
  },
  "world-of-warcraft-the-war-within": {
    cover: "https://gear.blizzard.com/cdn/shop/collections/war-within-collection-banner_0000_02292024-BGS-War-Within-Landing-Hero-Banner-KeyArt.png",
    hero: "https://gear.blizzard.com/cdn/shop/collections/war-within-collection-banner_0000_02292024-BGS-War-Within-Landing-Hero-Banner-KeyArt.png",
    shots: [],
    fit: "contain",
  },
  "avatar-frontiers-of-pandora": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2840770/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2840770/library_600x900.jpg",
    shots: [],
  },
  "batman-arkham-vr": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/502820/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/502820/library_600x900.jpg",
    shots: [],
  },
  "battlefield-bad-company": {
    cover: "https://store-images.s-microsoft.com/image/apps.26818.68975274938212993.7e43a6cc-16d3-4143-97aa-f66007f2c496.d05350c2-f7c5-4999-a6c6-23e039ed46e0",
    hero: "https://store-images.s-microsoft.com/image/apps.26818.68975274938212993.7e43a6cc-16d3-4143-97aa-f66007f2c496.d05350c2-f7c5-4999-a6c6-23e039ed46e0",
    shots: [],
  },
  "battlefield-redsec": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3028330/7f156ef258b0b34011363f8da61b7e2a714232c7/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3028330/7f156ef258b0b34011363f8da61b7e2a714232c7/header.jpg",
    shots: [],
    fit: "contain",
  },
  "call-of-duty-black-ops-6": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4384550/836828b783fc1208664d6c3f9fe88e9abf060813/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4384550/836828b783fc1208664d6c3f9fe88e9abf060813/header.jpg",
    shots: [],
    fit: "contain",
  },
  "call-of-duty-black-ops-7": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3606480/d7041a15f572f7702d5f4bc97e498cd3e1cc62e2/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3606480/d7041a15f572f7702d5f4bc97e498cd3e1cc62e2/header.jpg",
    shots: [],
    fit: "contain",
  },
  "control-resonant": {
    cover: "https://store-images.s-microsoft.com/image/apps.15204.13620263320704218.3e4e3672-2523-40bc-888a-b7dcef4d41e4.349d08b2-7dad-415c-81f3-d78c48abea12",
    hero: "https://store-images.s-microsoft.com/image/apps.15204.13620263320704218.3e4e3672-2523-40bc-888a-b7dcef4d41e4.349d08b2-7dad-415c-81f3-d78c48abea12",
    shots: [],
  },
  "divinity-ii-ego-draconis": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/219780/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/219780/library_600x900.jpg",
    shots: [],
  },
  "forza-horizon-3": {
    cover: "https://store-images.s-microsoft.com/image/apps.58425.13510798886196618.b6116342-bb1b-4855-8304-88c1cb3e6050.cd8962ae-980f-4868-a494-49fd3f2bf104",
    hero: "https://store-images.s-microsoft.com/image/apps.58425.13510798886196618.b6116342-bb1b-4855-8304-88c1cb3e6050.cd8962ae-980f-4868-a494-49fd3f2bf104",
    shots: [],
  },
  "gears-of-war": {
    cover: "https://store-images.s-microsoft.com/image/apps.39791.68631123789499032.6299bbb9-6778-40d5-965f-080b552baa15.c327f5b7-91e3-410e-82c2-fa853abddf3a",
    hero: "https://store-images.s-microsoft.com/image/apps.39791.68631123789499032.6299bbb9-6778-40d5-965f-080b552baa15.c327f5b7-91e3-410e-82c2-fa853abddf3a",
    shots: [],
  },
  "gears-of-war-2": {
    cover: "https://store-images.s-microsoft.com/image/apps.45516.65595136073047161.857e51a5-2b52-4c0e-8ac2-92b6b4609fc2.d6aede50-9d8f-4813-9417-fab3a1d88e74",
    hero: "https://store-images.s-microsoft.com/image/apps.45516.65595136073047161.857e51a5-2b52-4c0e-8ac2-92b6b4609fc2.d6aede50-9d8f-4813-9417-fab3a1d88e74",
    shots: [],
  },
  "gears-of-war-3": {
    cover: "https://store-images.s-microsoft.com/image/apps.6999.68607194681373551.b4c09a44-be36-42d6-96c5-4a33b566becd.b154bd7a-3407-4b06-b2de-cdf13afa2ddd",
    hero: "https://store-images.s-microsoft.com/image/apps.6999.68607194681373551.b4c09a44-be36-42d6-96c5-4a33b566becd.b154bd7a-3407-4b06-b2de-cdf13afa2ddd",
    shots: [],
  },
  "gears-of-war-judgment": {
    cover: "https://store-images.s-microsoft.com/image/apps.38790.70323071690757883.aa344172-c923-4b38-a055-9ce9a093bc86.fa2e3328-f1d7-4b43-b5e3-cfd7c69ee9d2",
    hero: "https://store-images.s-microsoft.com/image/apps.38790.70323071690757883.aa344172-c923-4b38-a055-9ce9a093bc86.fa2e3328-f1d7-4b43-b5e3-cfd7c69ee9d2",
    shots: [],
  },
  "god-of-war": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80490_00/JiyjtVtELHxbYkTeFpMOigRQuxFZKzXH.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80490_00/JiyjtVtELHxbYkTeFpMOigRQuxFZKzXH.png",
    shots: [],
    fit: "contain",
  },
  "god-of-war-ii": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80491_00/OFzbizIMmFZknOAEETGdoPMxwERZwBrG.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80491_00/OFzbizIMmFZknOAEETGdoPMxwERZwBrG.png",
    shots: [],
    fit: "contain",
  },
  "god-of-war-iii": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/BCUS98111_00/ManBJiKWROmZqSWkRoTipMuZskitlObB.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/BCUS98111_00/ManBJiKWROmZqSWkRoTipMuZskitlObB.png",
    shots: [],
    fit: "contain",
  },
  "god-of-war-ascension": {
    cover: "https://vulcan.dl.playstation.net/img/cfn/11307HFBdLsSDyo6A8HhgW9PDczb7Gx9BhkNmqgX1femjiYYaoB4PIjOs_IEsMqsQEo9hkv1dFb0T_FQnE1Yg_-UPn8-H5tt.png",
    hero: "https://vulcan.dl.playstation.net/img/cfn/11307HFBdLsSDyo6A8HhgW9PDczb7Gx9BhkNmqgX1femjiYYaoB4PIjOs_IEsMqsQEo9hkv1dFb0T_FQnE1Yg_-UPn8-H5tt.png",
    shots: [],
    fit: "contain",
  },
  "god-of-war-ragnarok-valhalla": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202312/0900/098530cb647681dc3447df87bef58bb432e8b5ea85c299f5.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202312/0900/098530cb647681dc3447df87bef58bb432e8b5ea85c299f5.png",
    shots: [],
    fit: "contain",
  },
  "god-of-war-sons-of-sparta": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202602/0519/7260437aae9056d5bd34225e4fce98ca8bb0ef1cd8e6471f.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202602/0519/7260437aae9056d5bd34225e4fce98ca8bb0ef1cd8e6471f.png",
    shots: [],
    fit: "contain",
  },
  "grand-theft-auto-the-trilogy-the-definitive-edition": {
    cover: "https://store-images.s-microsoft.com/image/apps.57363.13891741615152497.1b51db0f-d07a-4f3e-99a9-33969e284e22.33f75fbf-7153-4b7a-8f8b-7ce2aa42219a",
    hero: "https://store-images.s-microsoft.com/image/apps.57363.13891741615152497.1b51db0f-d07a-4f3e-99a9-33969e284e22.33f75fbf-7153-4b7a-8f8b-7ce2aa42219a",
    shots: [],
  },
  "horizon-call-of-the-mountain": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202207/0615/eicVspHDlt11H1xtnsw5dgkz.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202207/0615/eicVspHDlt11H1xtnsw5dgkz.png",
    shots: [],
    fit: "contain",
  },
  "horizon-forbidden-west": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2420110/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2420110/library_600x900.jpg",
    shots: [],
  },
  "horizon-forbidden-west-burning-shores": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202303/1316/2f7052d05eb7cbf6d3163c8ebe86402b78605f43275732a4.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202303/1316/2f7052d05eb7cbf6d3163c8ebe86402b78605f43275732a4.png",
    shots: [],
    fit: "contain",
  },
  "horizon-hunters-gathering": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4244910/65f5c56f4f403080c66023759372b833f4763cbc/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4244910/65f5c56f4f403080c66023759372b833f4763cbc/header.jpg",
    shots: [],
    fit: "contain",
  },
  "killzone": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80856_00/mwiJiFUAjHoRPigiPwROEMnYyhqydEvo.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/NPUA80856_00/mwiJiFUAjHoRPigiPwROEMnYyhqydEvo.png",
    shots: [],
    fit: "contain",
  },
  "killzone-liberation": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202305/2417/d0399217d9d02ae08e76585581f6647097d73a29a43e191d.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202305/2417/d0399217d9d02ae08e76585581f6647097d73a29a43e191d.png",
    shots: [],
    fit: "contain",
  },
  "killzone-shadow-fall": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/CUSA00190_00/8ykAfRLWqsrrvrdD7JgwUr8y5ERnRTzD.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/CUSA00190_00/8ykAfRLWqsrrvrdD7JgwUr8y5ERnRTzD.png",
    shots: [],
    fit: "contain",
  },
  "lego-horizon-adventures": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2428810/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2428810/library_600x900.jpg",
    shots: [],
  },
  "pragmata": {
    cover: "https://store-images.s-microsoft.com/image/apps.62731.14635635892691285.c714c5ad-73ed-425e-81b8-f766ad7ad689.d1146721-c497-4318-bf89-be5b0000f3a4",
    hero: "https://store-images.s-microsoft.com/image/apps.62731.14635635892691285.c714c5ad-73ed-425e-81b8-f766ad7ad689.d1146721-c497-4318-bf89-be5b0000f3a4",
    shots: [],
  },
  "star-wars-battlefront": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1237980/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1237980/library_600x900.jpg",
    shots: [],
  },
  "the-division-2-battle-for-brooklyn": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3572140/9c361a3cefa276313efda47b205791dc18993743/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3572140/9c361a3cefa276313efda47b205791dc18993743/header.jpg",
    shots: [],
    fit: "contain",
  },
  "the-division-2-warlords-of-new-york": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2222570/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2222570/header.jpg",
    shots: [],
    fit: "contain",
  },
  "the-showdown-effect": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2242420/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2242420/library_600x900.jpg",
    shots: [],
  },
  "the-witcher-3-blood-and-wine": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/378648/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/378648/header.jpg",
    shots: [],
    fit: "contain",
  },
  "the-witcher-3-hearts-of-stone": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/378649/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/378649/header.jpg",
    shots: [],
    fit: "contain",
  },
  "titanfall": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1454890/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1454890/library_600x900.jpg",
    shots: [],
  },
  "world-in-conflict": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/21760/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/21760/header.jpg",
    shots: [],
    fit: "contain",
  },
  "assassins-creed-codename-hexe": {
    cover: "https://staticctf.ubisoft.com/J3yJr34U2pZ2Ieem48Dwy9uqj5PNUQTn/6UDlPv77EzAfDglr4TpYVo/42bfbcc282cd33c8f809daae93b3a31b/Hexe.jpg",
    hero: "https://staticctf.ubisoft.com/J3yJr34U2pZ2Ieem48Dwy9uqj5PNUQTn/6UDlPv77EzAfDglr4TpYVo/42bfbcc282cd33c8f809daae93b3a31b/Hexe.jpg",
    shots: [],
    fit: "contain",
  },
  "assassins-creed-ii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/33230/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/33230/library_600x900.jpg",
    shots: [],
  },
  "assassins-creed-iv-black-flag": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/242050/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/242050/library_600x900.jpg",
    shots: [],
  },
  "assassins-creed-unity": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/289650/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/289650/library_600x900.jpg",
    shots: [],
  },
  "assassins-creed-valhalla": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2208920/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2208920/library_600x900.jpg",
    shots: [],
  },
  "call-of-duty-advanced-warfare": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/209650/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/209650/library_600x900.jpg",
    shots: [],
  },
  "call-of-duty-modern-warfare-3-sledgehammer": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/42680/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/42680/library_600x900.jpg",
    shots: [],
  },
  "call-of-duty-modern-warfare-iii": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3595270/a3070fe258d1e2a0232aad783d34f927629dbd21/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3595270/a3070fe258d1e2a0232aad783d34f927629dbd21/library_capsule.jpg",
    shots: [],
  },
  "call-of-duty-vanguard": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1985820/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1985820/library_600x900.jpg",
    shots: [],
  },
  "call-of-duty-wwii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/476600/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/476600/library_600x900.jpg",
    shots: [],
  },
  concord: {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2443720/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2443720/library_600x900.jpg",
    shots: [],
  },
  "death-stranding": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1190460/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1190460/library_600x900.jpg",
    shots: [],
  },
  "death-stranding-2-on-the-beach": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3280350/9b523fd411eeaefe80f238489745325a1cd2317f/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3280350/9b523fd411eeaefe80f238489745325a1cd2317f/library_capsule.jpg",
    shots: [],
  },
  "death-stranding-directors-cut": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1850570/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1850570/library_600x900.jpg",
    shots: [],
  },
  "destiny-the-taken-king": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP0002/NPUB31202_00/gd1Ket9NZ5m32ibWj3wH6ALOWZDMZaR9.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP0002/NPUB31202_00/gd1Ket9NZ5m32ibWj3wH6ALOWZDMZaR9.png",
    shots: [],
    fit: "contain",
  },
  "far-cry-3": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/220240/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/220240/library_600x900.jpg",
    shots: [],
  },
  "far-cry-5": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/552520/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/552520/library_600x900.jpg",
    shots: [],
  },
  "final-fantasy-resonance": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3259780/21d8a7c692803448c79426fc88910d8658a058a8/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3259780/21d8a7c692803448c79426fc88910d8658a058a8/library_capsule.jpg",
    shots: [],
  },
  "final-fantasy-vii-rebirth": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2909400/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2909400/library_600x900.jpg",
    shots: [],
  },
  "final-fantasy-vii-remake": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1462040/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1462040/library_600x900.jpg",
    shots: [],
  },
  "final-fantasy-vii-revelation": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4354570/4ef64a06f35ba298f12ea3f64421756cd5dff9b6/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4354570/4ef64a06f35ba298f12ea3f64421756cd5dff9b6/library_capsule.jpg",
    shots: [],
  },
  "final-fantasy-xiii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/292120/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/292120/library_600x900.jpg",
    shots: [],
  },
  "final-fantasy-xiv": {
    cover: "/covers/final-fantasy-xiv.jpg",
    hero: "/covers/final-fantasy-xiv.jpg",
    shots: [],
    fit: "contain",
  },
  "final-fantasy-xiv-a-realm-reborn": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/39210/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/39210/library_600x900.jpg",
    shots: [],
  },
  "final-fantasy-xiv-dawntrail": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2649240/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2649240/header.jpg",
    shots: [],
    fit: "contain",
  },
  "final-fantasy-xv": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/637650/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/637650/library_600x900.jpg",
    shots: [],
  },
  "final-fantasy-xvi": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2515020/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2515020/library_600x900.jpg",
    shots: [],
  },
  "halo-4": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1064273/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1064273/header.jpg",
    shots: [],
    fit: "contain",
  },
  "halo-5-guardians": {
    cover: "https://store-images.s-microsoft.com/image/apps.10920.69279545232152045.f1a4a87c-fcc9-4b7c-a620-f6c56eb2d5ad.537d404f-d551-430c-8000-9a4c657bf354",
    hero: "https://store-images.s-microsoft.com/image/apps.10920.69279545232152045.f1a4a87c-fcc9-4b7c-a620-f6c56eb2d5ad.537d404f-d551-430c-8000-9a4c657bf354",
    shots: [],
    fit: "contain",
  },
  "halo-campaign-evolved": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2806050/712eb45cff910f317c1a7e8fc5f487f26f83c195/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2806050/712eb45cff910f317c1a7e8fc5f487f26f83c195/library_capsule.jpg",
    shots: [],
  },
  "halo-infinite": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1240440/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1240440/library_600x900.jpg",
    shots: [],
  },
  "halo-the-master-chief-collection": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/976730/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/976730/library_600x900.jpg",
    shots: [],
  },
  "halo-wars-2": {
    cover: "https://store-images.s-microsoft.com/image/apps.53461.13510798886375954.2bd17aeb-ccc6-4036-989d-32d2eba17cb4.5d2d8045-b64c-414b-be60-78bc5c7e85f2",
    hero: "https://store-images.s-microsoft.com/image/apps.53461.13510798886375954.2bd17aeb-ccc6-4036-989d-32d2eba17cb4.5d2d8045-b64c-414b-be60-78bc5c7e85f2",
    shots: [],
    fit: "contain",
  },
  "metal-gear-solid-4-guns-of-the-patriots": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2492670/157a186fed0c042110ab99871bdad8e341811ec1/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2492670/157a186fed0c042110ab99871bdad8e341811ec1/library_capsule.jpg",
    shots: [],
  },
  "metal-gear-solid-peace-walker": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2492660/6479b0948eb7ca5fc0dc7cde66df9b015f15f503/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2492660/6479b0948eb7ca5fc0dc7cde66df9b015f15f503/library_capsule.jpg",
    shots: [],
  },
  "metal-gear-solid-v-ground-zeroes": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/311340/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/311340/header.jpg",
    shots: [],
    fit: "contain",
  },
  "metal-gear-solid-v-the-phantom-pain": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/287700/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/287700/library_600x900.jpg",
    shots: [],
  },
  od: {
    cover: "/covers/od.jpg",
    hero: "/covers/od.jpg",
    shots: [],
    fit: "contain",
  },
  "rainbow-six-mobile-ubisoft-montreal": {
    cover: "https://staticctf.ubisoft.com/J3yJr34U2pZ2Ieem48Dwy9uqj5PNUQTn/72GjUQubvkm7i7afhmsEXd/d665213a90b3aef5f0e59458e3a78468/r6m_pagemeta_logo_nov24.jpg",
    hero: "https://staticctf.ubisoft.com/J3yJr34U2pZ2Ieem48Dwy9uqj5PNUQTn/72GjUQubvkm7i7afhmsEXd/d665213a90b3aef5f0e59458e3a78468/r6m_pagemeta_logo_nov24.jpg",
    shots: [],
    fit: "contain",
  },
  "rainbow-six-siege-x": {
    cover: "https://staticctf.ubisoft.com/J3yJr34U2pZ2Ieem48Dwy9uqj5PNUQTn/4IZecJyhvcIUxxu0Rd1vjX/99fe1a724d46a4d9ca70c76c7a78496f/r6s-homepage-meta__1_.jpg",
    hero: "https://staticctf.ubisoft.com/J3yJr34U2pZ2Ieem48Dwy9uqj5PNUQTn/4IZecJyhvcIUxxu0Rd1vjX/99fe1a724d46a4d9ca70c76c7a78496f/r6s-homepage-meta__1_.jpg",
    shots: [],
    fit: "contain",
  },
  "tom-clancys-rainbow-six-siege": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/359550/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/359550/library_600x900.jpg",
    shots: [],
  },
  "watch-dogs": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/243470/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/243470/header.jpg",
    shots: [],
    fit: "contain",
  },
  "toy-story-3-the-video-game": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4049180/edbe257fe5ce3066d941b005c1173ca03450672b/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4049180/edbe257fe5ce3066d941b005c1173ca03450672b/library_capsule.jpg",
    shots: [],
  },
  "cars-2-the-video-game": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/301760/382083d822a6df7294e4efe56463359b89f2490f/library_600x900.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/301760/382083d822a6df7294e4efe56463359b89f2490f/library_600x900.jpg",
    shots: [],
  },
  "disney-infinity": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/541640/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/541640/header.jpg",
    shots: [],
    fit: "contain",
  },
  "disney-infinity-2-0-marvel-super-heroes": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/541660/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/541660/header.jpg",
    shots: [],
    fit: "contain",
  },
  "disney-infinity-3-0": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/541670/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/541670/header.jpg",
    shots: [],
    fit: "contain",
  },
  "cars-3-driven-to-win": {
    cover: "/covers/cars-3-driven-to-win.jpg",
    hero: "/covers/cars-3-driven-to-win.jpg",
    shots: [],
  },
  "hogwarts-legacy": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/990080/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/990080/library_600x900.jpg",
    shots: [],
  },
  "tomb-raider-legend": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/7000/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/7000/library_600x900.jpg",
    shots: [],
  },
  "tomb-raider-underworld": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/8140/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/8140/library_600x900.jpg",
    shots: [],
  },
  "lara-croft-and-the-guardian-of-light": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/35130/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/35130/library_600x900.jpg",
    shots: [],
  },
  "tomb-raider": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/203160/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/203160/library_600x900.jpg",
    shots: [],
  },
  "rise-of-the-tomb-raider": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/391220/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/391220/library_600x900.jpg",
    shots: [],
  },
  "shadow-of-the-tomb-raider": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/750920/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/750920/library_600x900.jpg",
    shots: [],
  },
  "marvels-avengers": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/997070/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/997070/library_600x900.jpg",
    shots: [],
  },
  "tomb-raider-i-iii-remastered": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2478970/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2478970/library_600x900.jpg",
    shots: [],
  },
  "perfect-dark": {
    cover: "/covers/perfect-dark.webp",
    hero: "/covers/perfect-dark.webp",
    shots: [],
    fit: "contain",
  },
  "tomb-raider-legacy-of-atlantis": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3558670/9da365c6dd7f21eff671a6c6854a680a6ac63f11/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3558670/9da365c6dd7f21eff671a6c6854a680a6ac63f11/library_capsule.jpg",
    shots: [],
  },
  "tomb-raider-catalyst": {
    cover: "/covers/tomb-raider-catalyst.png",
    hero: "/covers/tomb-raider-catalyst.png",
    shots: [],
    fit: "contain",
  },
  "doom-3": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/9050/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/9050/library_600x900.jpg",
    shots: [],
  },
  "rage": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/9200/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/9200/library_600x900.jpg",
    shots: [],
  },
  "doom": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/379720/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/379720/library_600x900.jpg",
    shots: [],
  },
  "quake-champions": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/611500/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/611500/library_600x900.jpg",
    shots: [],
  },
  "doom-eternal": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/782330/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/782330/library_600x900.jpg",
    shots: [],
  },
  "doom-eternal-the-ancient-gods-part-one": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1098292/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1098292/library_600x900.jpg",
    shots: [],
  },
  "doom-the-dark-ages": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3017860/e670b2a17acb4bfd60dfb8fb6d4d8cb5b1d5c07c/library_600x900_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3017860/cb7f48519b32b084790349feefe924cdeaa6d027/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3017860/ss_bbb5ead71b9321c6ba9bfc8941917136f9961fdb.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3017860/ss_18de5ba08a6468e26bdc7a991fb00d3383e36d0c.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3017860/ss_16b0964c1f3cd34f6952deafc0d82d7a1ec0a90e.1920x1080.jpg",
    ],
  },
  "doom-the-dark-ages-revelations": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3469450/315561e6663dbda1fa28f3907cb2d4208df53302/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3469450/315561e6663dbda1fa28f3907cb2d4208df53302/library_capsule.jpg",
    shots: [],
  },
  "wolfenstein-the-new-order": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/201810/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/201810/library_600x900.jpg",
    shots: [],
  },
  "wolfenstein-the-old-blood": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/350080/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/350080/library_600x900.jpg",
    shots: [],
  },
  "wolfenstein-ii-the-new-colossus": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/612880/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/612880/library_600x900.jpg",
    shots: [],
  },
  "wolfenstein-youngblood": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1056960/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1056960/library_600x900.jpg",
    shots: [],
  },
  "wolfenstein-cyberpilot": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1056970/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1056970/library_600x900.jpg",
    shots: [],
  },
  "indiana-jones-and-the-great-circle": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2677660/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2677660/library_600x900.jpg",
    shots: [],
  },
  "indiana-jones-and-the-great-circle-the-order-of-giants": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2830500/9d8fbe18f78ed348de14c681bcc7182d6a5bd996/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2830500/9d8fbe18f78ed348de14c681bcc7182d6a5bd996/header.jpg",
    shots: [],
    fit: "contain",
  },
  "f-e-a-r": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/21090/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/21090/header.jpg",
    shots: [],
    fit: "contain",
  },
  "condemned-criminal-origins": {
    cover: "/covers/condemned-criminal-origins.jpg",
    hero: "/covers/condemned-criminal-origins.jpg",
    shots: [],
  },
  "f-e-a-r-2-project-origin": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/16450/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/16450/header.jpg",
    shots: [],
    fit: "contain",
  },
  "gotham-city-impostors": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/206210/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/206210/header.jpg",
    shots: [],
    fit: "contain",
  },
  "guardians-of-middle-earth": {
    cover: "/covers/guardians-of-middle-earth.jpg",
    hero: "/covers/guardians-of-middle-earth.jpg",
    shots: [],
    fit: "contain",
  },
  "middle-earth-shadow-of-mordor": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/241930/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/241930/library_600x900.jpg",
    shots: [],
  },
  "middle-earth-shadow-of-war": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/356190/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/356190/library_600x900.jpg",
    shots: [],
  },
  "neverwinter-nights-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2738630/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2738630/library_600x900.jpg",
    shots: [],
  },
  "alpha-protocol": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/34010/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/34010/library_600x900.jpg",
    shots: [],
  },
  "fallout-new-vegas": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/22380/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/22380/library_600x900.jpg",
    shots: [],
  },
  "dungeon-siege-iii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/39160/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/39160/library_600x900.jpg",
    shots: [],
  },
  "pillars-of-eternity": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/291650/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/291650/library_600x900.jpg",
    shots: [],
  },
  "pillars-of-eternity-ii-deadfire": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/560130/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/560130/library_600x900.jpg",
    shots: [],
  },
  "the-outer-worlds": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/578650/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/578650/library_600x900.jpg",
    shots: [],
  },
  "grounded": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/962130/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/962130/library_600x900.jpg",
    shots: [],
  },
  "pentiment": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1205520/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1205520/library_600x900.jpg",
    shots: [],
  },
  "avowed": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2457220/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2457220/library_600x900.jpg",
    shots: [],
  },
  "grounded-2": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2661300/64f074d18d8f7f0a9a48b7cffb7967193c5ad389/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2661300/64f074d18d8f7f0a9a48b7cffb7967193c5ad389/library_capsule.jpg",
    shots: [],
  },
  "the-outer-worlds-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1449110/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1449110/library_600x900.jpg",
    shots: [],
  },
  "sid-meiers-civilization-iv": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/3900/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/3900/header.jpg",
    shots: [],
  },
  "sid-meiers-civilization-v": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/8930/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/8930/header.jpg",
    shots: [],
  },
  "xcom-enemy-unknown": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/200510/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/200510/header.jpg",
    shots: [],
  },
  "sid-meiers-civilization-beyond-earth": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/65980/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/65980/header.jpg",
    shots: [],
  },
  "xcom-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/268500/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/268500/header.jpg",
    shots: [],
  },
  "sid-meiers-civilization-vi": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/289070/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/289070/header.jpg",
    shots: [],
  },
  "marvels-midnight-suns": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/368260/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/368260/header.jpg",
    shots: [],
  },
  "sid-meiers-civilization-vii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1295660/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1295660/header.jpg",
    shots: [],
  },
  "civilization-vii-earthrise": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5032500/3c4c15780d77ed266d14a4b547cc7a98c37d2b56/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5032500/3c4c15780d77ed266d14a4b547cc7a98c37d2b56/header.jpg",
    shots: [],
    fit: "contain",
  },
  "mafia-ii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/50130/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/50130/header.jpg",
    shots: [],
  },
  "mafia-iii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/360430/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/360430/header.jpg",
    shots: [],
  },
  "mafia-ii-definitive-edition": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1030830/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1030830/header.jpg",
    shots: [],
  },
  "mafia-definitive-edition": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1030840/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1030840/header.jpg",
    shots: [],
  },
  "mafia-the-old-country": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1941540/3c2e4dee10f72e061ed382064be68b9648902534/library_600x900.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1941540/d06980bb8f41737ca68da8eed40079347db09c84/header.jpg",
    shots: [],
  },
  bioshock: {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/7670/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/7670/header.jpg",
    shots: [],
  },
  "bioshock-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/8850/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/8850/header.jpg",
    shots: [],
  },
  "bioshock-infinite": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/8870/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/8870/header.jpg",
    shots: [],
  },
  "bioshock-the-collection": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP1001/CUSA03979_00/ivePKSUfdcJLlHTUTVLfWVCElVosmzyx.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP1001/CUSA03979_00/ivePKSUfdcJLlHTUTVLfWVCElVosmzyx.png",
    shots: [],
    fit: "contain",
  },
  "wing-commander-iii-heart-of-the-tiger": {
    cover: "https://images.gog-statics.com/5c1ded78e93ac1c47a60453cf7dc47ef0ab11b262a351c68f6ec9b3c6401d7e6.jpg",
    hero: "https://images.gog-statics.com/5c1ded78e93ac1c47a60453cf7dc47ef0ab11b262a351c68f6ec9b3c6401d7e6.jpg",
    shots: [],
  },
  freelancer: {
    cover: "/covers/freelancer.jpg",
    hero: "/covers/freelancer.jpg",
    shots: [],
  },
  "star-citizen": {
    cover: "/covers/star-citizen.png",
    hero: "/covers/star-citizen.png",
    shots: [],
    fit: "contain",
  },
  "squadron-42": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4045720/4a526cba9b0ce5aff3e4bd12cac18a09dd6cb823/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4045720/bb659b93138f2881c155b84c8896463acc041e9f/header.jpg",
    shots: [],
  },
  "heavenly-sword": {
    cover: "/covers/heavenly-sword.jpg",
    hero: "/covers/heavenly-sword.jpg",
    shots: [],
  },
  "enslaved-odyssey-to-the-west": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/245280/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/245280/header.jpg",
    shots: [],
    fit: "contain",
  },
  "dmc-devil-may-cry": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/220440/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/220440/header.jpg",
    shots: [],
  },
  "hellblade-senuas-sacrifice": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/414340/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/414340/header.jpg",
    shots: [],
  },
  "bleeding-edge": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1189800/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1189800/header.jpg",
    shots: [],
  },
  "senuas-saga-hellblade-ii": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2461850/4108735f0ba6db0145038557fe63689c5bd89997/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2461850/eeba63cff53a732f380249a09b0be2bbf49f2635/header.jpg",
    shots: [],
  },
  "syphon-filter": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202204/2823/0WLmn0eqqNUvsKgVUqcYgLdy.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202204/2823/0WLmn0eqqNUvsKgVUqcYgLdy.png",
    shots: [],
    fit: "contain",
  },
  "syphon-filter-logans-shadow": {
    cover: "/covers/syphon-filter-logans-shadow.jpg",
    hero: "/covers/syphon-filter-logans-shadow.jpg",
    shots: [],
  },
  "resistance-retribution": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/UCUS98668_00/nWgWojARJyPSXeeq3ydHHcSbgDK7MXeI.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/UCUS98668_00/nWgWojARJyPSXeeq3ydHHcSbgDK7MXeI.png",
    shots: [],
    fit: "contain",
  },
  "uncharted-golden-abyss": {
    cover: "https://apollo2.dl.playstation.net/cdn/UP9000/PCSA00029_00/nMrqcAvVgRhVeLIYGnnDThQMAYpWEHvC.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP9000/PCSA00029_00/nMrqcAvVgRhVeLIYGnnDThQMAYpWEHvC.png",
    shots: [],
    fit: "contain",
  },
  "days-gone": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1259420/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1259420/header.jpg",
    shots: [],
  },
  "days-gone-remastered": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202502/1302/5453188f455facc3bee8fc154b46786dd89ef4d5a938f33b.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202502/1302/5453188f455facc3bee8fc154b46786dd89ef4d5a938f33b.png",
    shots: [],
    fit: "contain",
  },
  "metal-gear-survive": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/543900/header.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/543900/header.jpg",
    shots: [],
    fit: "contain",
  },
  "efootball-2022": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1665460/b9a7f2c0dc8e2cc1e3a7ea099833388f3125d4c9/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1665460/86619d0fb7126b3d5276004175f9a62181223c0f/header.jpg",
    shots: [],
  },
  "metal-gear-solid-master-collection-vol-1": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/subs/886313/2ea0cda51d50162f88de0b046054056c0a292711/hero_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/subs/886313/2ea0cda51d50162f88de0b046054056c0a292711/hero_capsule.jpg",
    shots: [],
    fit: "contain",
  },
  "silent-hill-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2124490/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2124490/header.jpg",
    shots: [],
  },
  "metal-gear-solid-delta-snake-eater": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2417610/library_600x900.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2417610/05c97cbcd0cfc27c8ed6c7fc6d81e0995aa2a7d4/header.jpg",
    shots: [],
  },
  "silent-hill-f": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/0712ff9970f602f1099816cf607ab659566befb0/library_600x900.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2947440/7e5d923ac622bd1775ebc9b5d4b5b0a24bf5ed40/header.jpg",
    shots: [],
  },
  "metal-gear-solid-master-collection-vol-2": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3859630/8b970d73291ba668a4d92274cfa1380b01a9b1ca/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3859630/31d5f5ef4a143bf915429e307f37cab6e2939678/header.jpg",
    shots: [],
  },
  "silent-hill-townfall": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1636440/cdad5ea5a7f19f1394a6393416c83720664ecf81/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1636440/0ed1cb4bc30631f95b92f7f13bb06c15d49b4afa/header.jpg",
    shots: [],
  },
  "star-wars-squadrons": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1222730/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1222730/header.jpg",
    shots: [],
  },
  "dead-space": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1693980/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1693980/header.jpg",
    shots: [],
  },
  "star-wars-battlefront-ii-ea-motive": {
    cover: "https://store-images.s-microsoft.com/image/apps.26709.68153237703585361.0e9ed8c6-014c-46b9-a70c-d7521de52007.4bef396d-b695-4c1b-9b0e-f177ca35a300",
    hero: "https://store-images.s-microsoft.com/image/apps.26709.68153237703585361.0e9ed8c6-014c-46b9-a70c-d7521de52007.4bef396d-b695-4c1b-9b0e-f177ca35a300",
    shots: [],
    fit: "contain",
  },
  "battlefield-6-ea-motive": {
    cover: "https://images.igdb.com/igdb/image/upload/t_cover_big_2x/coa5zt.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2807960/c12d12ce3c7d217398d3fcad77427bfc9d57c570/header.jpg",
    shots: [],
  },
  borderlands: {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/8980/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/8980/header.jpg",
    shots: [],
  },
  "duke-nukem-forever": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/57900/235d6b0883205e610d4daa865bd2007d659a7965/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/57900/a64f210082dab463bd46c6729f5b98f48823d0c7/header.jpg",
    shots: [],
  },
  "borderlands-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/49520/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/49520/header.jpg",
    shots: [],
  },
  "aliens-colonial-marines": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/49540/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/49540/header.jpg",
    shots: [],
  },
  battleborn: {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/394230/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/394230/header.jpg",
    shots: [],
  },
  "borderlands-3": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/397540/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/397540/header.jpg",
    shots: [],
  },
  "tiny-tinas-wonderlands": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1286680/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1286680/header.jpg",
    shots: [],
  },
  "new-tales-from-the-borderlands": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1454970/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1454970/header.jpg",
    shots: [],
  },
  "borderlands-4": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1285190/e68c1eeacfc21e61e5a03ae81a20694856665af4/library_600x900.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1285190/986a88d1b0e1420b00183def2a7034508353afa3/header.jpg",
    shots: [],
  },
  "killzone-2": {
    cover: "/covers/killzone-2.jpg",
    hero: "/covers/killzone-2.jpg",
    shots: [],
  },
  "killzone-3": {
    cover: "/covers/killzone-3.jpg",
    hero: "/covers/killzone-3.jpg",
    shots: [],
  },
  "resistance-3": {
    cover: "/covers/resistance-3.png",
    hero: "/covers/resistance-3.png",
    shots: [],
  },
  infamous: {
    cover: "/covers/infamous.jpg",
    hero: "/covers/infamous.jpg",
    shots: [],
  },
  "demons-souls": {
    cover: "/covers/demons-souls.jpg",
    hero: "/covers/demons-souls.jpg",
    shots: [],
  },
  destiny: {
    cover: "/covers/destiny.jpg",
    hero: "/covers/destiny.jpg",
    shots: [],
  },
  overwatch: {
    cover: "/covers/overwatch.jpg",
    hero: "/covers/overwatch.jpg",
    shots: [],
  },
  "forza-horizon": {
    cover: "/covers/forza-horizon.jpg",
    hero: "/covers/forza-horizon.jpg",
    shots: [],
  },
  "forza-horizon-2": {
    cover: "/covers/forza-horizon-2.png",
    hero: "/covers/forza-horizon-2.png",
    shots: [],
  },
  "urban-chaos-riot-response": {
    cover: "/covers/urban-chaos-riot-response.jpg",
    hero: "/covers/urban-chaos-riot-response.jpg",
    shots: [],
  },
  crossfirex: {
    cover: "/covers/crossfirex.jpg",
    hero: "/covers/crossfirex.jpg",
    shots: [],
    fit: "contain",
  },
  "call-of-duty-black-ops-4": {
    cover: "https://vulcan.dl.playstation.net/img/cfn/113073miFl8n5KuJvbUODdSI8QAHJwVxQEnl2RAiJczrztnMIS-g3T2CyOvhthnE5hHJ7sRZ55W76sk30gfZWILvL0UAkzbT.png",
    hero: "https://vulcan.dl.playstation.net/img/cfn/113073miFl8n5KuJvbUODdSI8QAHJwVxQEnl2RAiJczrztnMIS-g3T2CyOvhthnE5hHJ7sRZ55W76sk30gfZWILvL0UAkzbT.png",
    shots: [],
    fit: "contain",
  },
  "god-of-war-laufey": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202609/1800/e1e187126032636435888915f17e26c3645661746a38362d.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202609/1800/e1e187126032636435888915f17e26c3645661746a38362d.png",
    // Official screenshots from playstation.com (Dec 2026).
    shots: [
      "https://gmedia.playstation.com/is/image/SIEPDC/god-of-war-laufey-wm-screenshot-battle-en-30may26?$1600px$",
      "https://gmedia.playstation.com/is/image/SIEPDC/god-of-war-laufey-wm-screenshot-02-en-1oct26?$1600px$",
      "https://gmedia.playstation.com/is/image/SIEPDC/god-of-war-laufey-wm-screenshot-gods-en-30may26?$1600px$",
      "https://gmedia.playstation.com/is/image/SIEPDC/god-of-war-laufey-wm-screenshot-everywhen-en-30may26?$1600px$",
      "https://gmedia.playstation.com/is/image/SIEPDC/god-of-war-laufey-wm-screenshot-magic-test-en-30may26?$1600px$",
      "https://gmedia.playstation.com/is/image/SIEPDC/god-of-war-laufey-wm-screenshot-leviathan-en-30may26?$1600px$",
    ],
    fit: "contain",
  },
  "marvels-blade": {
    cover: "/covers/marvels-blade.png",
    hero: "/covers/marvels-blade.png",
    shots: [],
    fit: "contain",
  },
  "horizon-steel-frontiers": {
    cover: "/covers/horizon-steel-frontiers.webp",
    hero: "/covers/horizon-steel-frontiers.webp",
    shots: [],
    fit: "contain",
  },
  "final-fantasy-xiv-evercold": {
    cover: "/covers/final-fantasy-xiv-evercold.jpg",
    hero: "/covers/final-fantasy-xiv-evercold.jpg",
    shots: [],
    fit: "contain",
  },
  "gran-turismo-4": {
    cover: "/covers/gran-turismo-4.jpg",
    hero: "/covers/gran-turismo-4.jpg",
    shots: [],
  },
  "gran-turismo-5": {
    cover: "/covers/gran-turismo-5.jpg",
    hero: "/covers/gran-turismo-5.jpg",
    shots: [],
  },
  "gran-turismo-6": {
    cover: "/covers/gran-turismo-6.jpg",
    hero: "/covers/gran-turismo-6.jpg",
    shots: [],
  },
  "gran-turismo-sport": {
    cover: "/covers/gran-turismo-sport.jpg",
    hero: "/covers/gran-turismo-sport.jpg",
    shots: [],
  },
  "gran-turismo-7": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202511/0707/303f5701426596a09891f9f33fa93e49ae522d5295b26dce.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202511/0707/303f5701426596a09891f9f33fa93e49ae522d5295b26dce.png",
    shots: [],
    fit: "contain",
  },
  "metroid-prime": {
    cover: "/covers/metroid-prime.jpg",
    hero: "/covers/metroid-prime.jpg",
    shots: [],
  },
  "metroid-prime-2-echoes": {
    cover: "/covers/metroid-prime-2-echoes.jpg",
    hero: "/covers/metroid-prime-2-echoes.jpg",
    shots: [],
  },
  "metroid-prime-3-corruption": {
    cover: "/covers/metroid-prime-3-corruption.jpg",
    hero: "/covers/metroid-prime-3-corruption.jpg",
    shots: [],
  },
  "metroid-prime-4-beyond": {
    cover: "/covers/metroid-prime-4-beyond.png",
    hero: "/covers/metroid-prime-4-beyond.png",
    shots: [],
    fit: "contain",
  },
  "donkey-kong-country-returns": {
    cover: "/covers/donkey-kong-country-returns.jpg",
    hero: "/covers/donkey-kong-country-returns.jpg",
    shots: [],
  },
  "donkey-kong-country-tropical-freeze": {
    cover: "/covers/donkey-kong-country-tropical-freeze.jpg",
    hero: "/covers/donkey-kong-country-tropical-freeze.jpg",
    shots: [],
  },
  "burnout-3-takedown": {
    cover: "/covers/burnout-3-takedown.jpg",
    hero: "/covers/burnout-3-takedown.jpg",
    shots: [],
  },
  "burnout-revenge": {
    cover: "/covers/burnout-revenge.jpg",
    hero: "/covers/burnout-revenge.jpg",
    shots: [],
  },
  "burnout-paradise": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1238080/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1238080/header.jpg",
    shots: [],
  },
  "need-for-speed-hot-pursuit": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1328660/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1328660/header.jpg",
    shots: [],
  },
  "need-for-speed-most-wanted": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1262560/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1262560/header.jpg",
    shots: [],
  },
  "need-for-speed-unbound": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1846380/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1846380/header.jpg",
    shots: [],
  },
  "battlefield-6-criterion": {
    cover: "https://images.igdb.com/igdb/image/upload/t_cover_big_2x/coa5zt.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2807960/c12d12ce3c7d217398d3fcad77427bfc9d57c570/header.jpg",
    shots: [],
  },
  "quake-4": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2210/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2210/header.jpg",
    shots: [],
  },
  "x-men-legends-ii-rise-of-apocalypse": {
    cover: "/covers/x-men-legends-ii.png",
    hero: "/covers/x-men-legends-ii.png",
    shots: [],
  },
  "marvel-ultimate-alliance": {
    cover: "/covers/marvel-ultimate-alliance.png",
    hero: "/covers/marvel-ultimate-alliance.png",
    shots: [],
  },
  "x-men-origins-wolverine": {
    cover: "/covers/x-men-origins-wolverine.jpg",
    hero: "/covers/x-men-origins-wolverine.jpg",
    shots: [],
  },
  wolfenstein: {
    cover: "/covers/wolfenstein.jpg",
    hero: "/covers/wolfenstein.jpg",
    shots: [],
  },
  singularity: {
    cover: "https://apollo2.dl.playstation.net/cdn/UP0002/BLUS30296_00/DDrsYxRVILqZBjmKFmuWQFLYQJbjhJaH.png",
    hero: "https://apollo2.dl.playstation.net/cdn/UP0002/BLUS30296_00/DDrsYxRVILqZBjmKFmuWQFLYQJbjhJaH.png",
    shots: [],
    fit: "contain",
  },
  "call-of-duty-warzone-raven": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1962663/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1962663/header.jpg",
    shots: [],
  },
  "call-of-duty-black-ops-cold-war-raven": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1985810/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1985810/header.jpg",
    shots: [],
  },
  "call-of-duty-black-ops-6-raven": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4384550/836828b783fc1208664d6c3f9fe88e9abf060813/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4384550/836828b783fc1208664d6c3f9fe88e9abf060813/header.jpg",
    shots: [],
    fit: "contain",
  },
  "call-of-duty-black-ops-7-raven": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3606480/d7041a15f572f7702d5f4bc97e498cd3e1cc62e2/header.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3606480/d7041a15f572f7702d5f4bc97e498cd3e1cc62e2/header.jpg",
    shots: [],
    fit: "contain",
  },
  "playerunknowns-battlegrounds": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/578080/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/578080/header.jpg",
    shots: [],
  },
  "pubg-battlegrounds": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/578080/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/578080/header.jpg",
    shots: [],
  },
  "pubg-mobile": {
    cover: "/covers/pubg-mobile.webp",
    hero: "/covers/pubg-mobile.webp",
    shots: [],
    fit: "contain",
  },
  "the-callisto-protocol": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1544020/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1544020/header.jpg",
    shots: [],
  },
  inzoi: {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2456740/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2456740/header.jpg",
    shots: [],
  },
  "subnautica-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1962700/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1962700/header.jpg",
    shots: [],
  },
  "pubg-ded-net": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2726580/f6882cbc60fee208544bad8252f08456eef66bce/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2726580/bff134ef0c79e105abb59a65a04bc1bde7917064/header.jpg",
    shots: [],
  },
  "persona-3": {
    cover: "/covers/persona-3.jpg",
    hero: "/covers/persona-3.jpg",
    shots: [],
  },
  "persona-4": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1113000/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1113000/header.jpg",
    shots: [],
  },
  catherine: {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/893180/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/893180/header.jpg",
    shots: [],
  },
  "shin-megami-tensei-iv": {
    cover: "/covers/shin-megami-tensei-iv.jpg",
    hero: "/covers/shin-megami-tensei-iv.jpg",
    shots: [],
    fit: "contain",
  },
  "persona-5": {
    cover: "/covers/persona-5.jpg",
    hero: "/covers/persona-5.jpg",
    shots: [],
  },
  "persona-5-royal": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1687950/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1687950/header.jpg",
    shots: [],
  },
  "shin-megami-tensei-v": {
    cover: "/covers/shin-megami-tensei-v.png",
    hero: "/covers/shin-megami-tensei-v.png",
    shots: [],
  },
  "soul-hackers-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1777620/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1777620/header.jpg",
    shots: [],
  },
  "persona-3-reload": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2161700/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2161700/header.jpg",
    shots: [],
  },
  "metaphor-refantazio": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2679460/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2679460/header.jpg",
    shots: [],
  },
  "persona-4-revival": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2963950/056cc71104978b202c5968ffb5003045c1931c95/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2963950/e83b7da1c2e9ddbed1a27038bd86e9714b2aa893/header.jpg",
    shots: [],
  },
  "persona-6": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2649560/54c775b46733158f4b419cde910c193636a8b6a5/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2649560/96402e10ba89cccb7906eecd235d7d812f8f9eb0/header.jpg",
    shots: [],
  },
  "yakuza-0": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/638970/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/638970/header.jpg",
    shots: [],
  },
  "yakuza-kiwami": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3717330/88f0d5cd257bea38e452d08cd2bdaa195d2dade1/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3717330/07bf98df23eb154febbf878a79ff02b915b6cc43/header.jpg",
    shots: [],
  },
  "yakuza-6-the-song-of-life": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1388590/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1388590/header.jpg",
    shots: [],
  },
  judgment: {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2058180/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2058180/header.jpg",
    shots: [],
  },
  "yakuza-like-a-dragon": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1235140/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1235140/header.jpg",
    shots: [],
  },
  "lost-judgment": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2058190/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2058190/header.jpg",
    shots: [],
  },
  "like-a-dragon-ishin": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1805480/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1805480/header.jpg",
    shots: [],
  },
  "like-a-dragon-gaiden-the-man-who-erased-his-name": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2375550/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2375550/header.jpg",
    shots: [],
  },
  "like-a-dragon-infinite-wealth": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2072450/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2072450/header.jpg",
    shots: [],
  },
  "like-a-dragon-pirate-yakuza-in-hawaii": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/3061810/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/3061810/header.jpg",
    shots: [],
  },
  "yakuza-kiwami-3-and-dark-ties": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3937550/178111b3ae2b727e29237c4db6a03ed68ce0ef27/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3937550/a90df0d7be6d8f1dd5d8eceb796840ff522d002a/header.jpg",
    shots: [],
  },
  "stranger-than-heaven": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4260840/b0056b5de9974b7cb60ca7b73590567fdd182572/library_capsule_2x.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4260840/3766e1f4bf75c55ddbf263f379b552b8c5f99e92/library_hero.jpg",
    shots: [
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4260840/f65464e2f5e566b75133e70b66835eaa1426b346/ss_f65464e2f5e566b75133e70b66835eaa1426b346.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4260840/3e647a8f13db648173828e0ab5f98361b3695617/ss_3e647a8f13db648173828e0ab5f98361b3695617.1920x1080.jpg",
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4260840/dde75984ccd7f1a6c957174b23cd4344bd0dbe44/ss_dde75984ccd7f1a6c957174b23cd4344bd0dbe44.1920x1080.jpg",
    ],
  },
  "ninja-gaiden-ii": {
    cover: "/covers/ninja-gaiden-ii.jpg",
    hero: "/covers/ninja-gaiden-ii.jpg",
    shots: [],
  },
  "ninja-gaiden-3": {
    cover: "/covers/ninja-gaiden-3.jpg",
    hero: "/covers/ninja-gaiden-3.jpg",
    shots: [],
  },
  nioh: {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/485510/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/485510/header.jpg",
    shots: [],
  },
  "nioh-2": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1325200/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1325200/header.jpg",
    shots: [],
  },
  "stranger-of-paradise-final-fantasy-origin": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1358700/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1358700/header.jpg",
    shots: [],
  },
  "wo-long-fallen-dynasty": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1448440/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1448440/header.jpg",
    shots: [],
  },
  "rise-of-the-ronin": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1340990/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1340990/header.jpg",
    shots: [],
  },
  "ninja-gaiden-2-black": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/3287520/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/3287520/header.jpg",
    shots: [],
  },
  "ninja-gaiden-4": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2627260/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2627260/header.jpg",
    shots: [],
  },
  "nioh-3": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3681010/a6c07532fbcfa8c7aeecddc251aa4a6a7156323c/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3681010/a21264e9fd476dcb2901c2432b598107d024c5a8/header.jpg",
    shots: [],
  },
  "wo-long-2-wings-of-ember": {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4507990/c29d2dde901146df7657a4e862cd1532cf988ab5/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4507990/7e7746ce07e19dc3a0e7f9b08546b9ffb9cbefd0/header.jpg",
    shots: [],
  },
  "black-desert-online": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/582660/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/582660/header.jpg",
    shots: [],
  },
  "black-desert": {
    cover: "https://vulcan.dl.playstation.net/ap/rnd/202606/0322/6c5b321746b4697a004cfa20a85ce8bef404953c59ba6063.png",
    hero: "https://vulcan.dl.playstation.net/ap/rnd/202606/0322/6c5b321746b4697a004cfa20a85ce8bef404953c59ba6063.png",
    shots: [],
    fit: "contain",
  },
  "crimson-desert": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/3321460/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/3321460/header.jpg",
    shots: [],
  },
  "battlefield-1-embark": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1238840/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1238840/header.jpg",
    shots: [],
  },
  "the-finals": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/2073850/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/2073850/header.jpg",
    shots: [],
  },
  "arc-raiders": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1808500/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1808500/header.jpg",
    shots: [],
  },
  "synduality-echo-of-ada": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/1245480/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/1245480/header.jpg",
    shots: [],
  },
  senua: {
    cover: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3676410/5ad0667d8601f21c99214753d55212e1f920698a/library_capsule.jpg",
    hero: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3676410/75370f45cdab9ada45b18804cd27d0897dd4c727/header.jpg",
    shots: [],
  },
  "metroid-prime-remastered": {
    cover: "https://assets.nintendo.com/image/upload/f_auto/q_auto/store/software/switch/70010000063709/32b85837beea0eee31220a59e247219662de4011f7a8c18fce61cf99a4933eb7",
    hero: "https://assets.nintendo.com/image/upload/f_auto/q_auto/store/software/switch/70010000063709/32b85837beea0eee31220a59e247219662de4011f7a8c18fce61cf99a4933eb7",
    shots: [],
    fit: "contain",
  },
  "pubg-blindspot": {
    cover: "https://cdn.akamai.steamstatic.com/steam/apps/3446700/library_600x900.jpg",
    hero: "https://cdn.akamai.steamstatic.com/steam/apps/3446700/header.jpg",
    shots: [],
  },
  dokev: {
    cover: "/covers/dokev.jpg",
    hero: "/covers/dokev.jpg",
    shots: [],
    fit: "contain",
  },
  "plan-8": {
    cover: "/covers/plan-8.jpg",
    hero: "/covers/plan-8.jpg",
    shots: [],
    fit: "contain",
  },
  divinity: {
    cover: "/covers/divinity.png",
    hero: "/covers/divinity.png",
    shots: [],
    fit: "contain",
  },
  "virtua-fighter-crossroads": {
    cover: "/covers/virtua-fighter-crossroads.png",
    hero: "/covers/virtua-fighter-crossroads.png",
    shots: [],
    fit: "contain",
  },
};

/**
 * Covers the ingest saved from IGDB (games.cover_url) for games that are not in GAME_ART.
 * The server fills this with loadDbCovers(); the root layout copies it to window.__GG_COVERS
 * so client components see the same covers.
 */
type CoverMap = Record<string, string>;
const coverStore = globalThis as unknown as { __GG_COVERS?: CoverMap };

export function registerCovers(map: CoverMap): void {
  coverStore.__GG_COVERS = { ...(coverStore.__GG_COVERS ?? {}), ...map };
}

export function dbCovers(): CoverMap {
  return coverStore.__GG_COVERS ?? {};
}

const logoStore = globalThis as unknown as { __GG_LOGOS?: CoverMap };

/** Studio logos the ingest saved from IGDB (studios.logo_url). The hand-kept logo list wins. */
export function registerLogos(map: CoverMap): void {
  logoStore.__GG_LOGOS = { ...(logoStore.__GG_LOGOS ?? {}), ...map };
}

export function dbLogos(): CoverMap {
  return logoStore.__GG_LOGOS ?? {};
}

export function dbLogo(slug: string): string | null {
  return logoStore.__GG_LOGOS?.[slug] ?? null;
}

const shotStore = globalThis as unknown as { __GG_SHOTS?: Record<string, string[]> };

/** Screenshots the ingest saved from IGDB (games.screenshots). Hand-picked shots in GAME_ART win. */
export function registerShots(map: Record<string, string[]>): void {
  shotStore.__GG_SHOTS = { ...(shotStore.__GG_SHOTS ?? {}), ...map };
}

export function hasCuratedArt(slug: string): boolean {
  return slug in GAME_ART;
}

function ownArt(slug: string): GameArtSet | null {
  const shots = shotStore.__GG_SHOTS?.[slug] ?? [];
  const curated = GAME_ART[slug];
  if (curated) return curated.shots.length || !shots.length ? curated : { ...curated, shots };
  const cover = coverStore.__GG_COVERS?.[slug];
  return cover ? { cover, hero: cover, shots } : null;
}

/**
 * The base game a DLC, expansion or edition belongs to, by slug: "ghost-of-yotei-echoes-of-sekigahara" belongs to
 * "ghost-of-yotei". The longest matching slug wins; a parent must be at least two words or eight letters, so short
 * titles don't swallow unrelated games.
 */
export function parentArtSlug(slug: string, known: Iterable<string>): string | null {
  let best: string | null = null;
  for (const candidate of known) {
    if (candidate === slug || !slug.startsWith(`${candidate}-`)) continue;
    if (!candidate.includes("-") && candidate.length < 8) continue;
    if (!best || candidate.length > best.length) best = candidate;
  }
  return best;
}

/** A game's own art, or its base game's art until IGDB has a cover for it. */
export function gameArt(slug: string): GameArtSet | null {
  const own = ownArt(slug);
  if (own) return own;
  const parent = parentArtSlug(slug, [...Object.keys(GAME_ART), ...Object.keys(coverStore.__GG_COVERS ?? {})]);
  return parent ? ownArt(parent) : null;
}
