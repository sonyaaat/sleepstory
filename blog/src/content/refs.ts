// Every reference was checked against its primary source (PubMed / publisher / Ontario Health) on 2026-12-07.
export type Ref = { id: string; cite: string; apa: string; url: string };

export const REFS: Ref[] = [
  {
    id: "chinoy2021",
    cite: "Chinoy et al., 2021",
    apa: "Chinoy, E. D., Cuellar, J. A., Huwa, K. E., Jameson, J. T., Watson, C. H., Bessman, S. C., Hirsch, D. A., Cooper, A. D., Drummond, S. P. A., & Markwald, R. R. (2021). Performance of seven consumer sleep-tracking devices compared with polysomnography. Sleep, 44(5), zsaa291.",
    url: "https://doi.org/10.1093/sleep/zsaa291",
  },
  {
    id: "clegg2023",
    cite: "Clegg-Kraynok et al., 2023",
    apa: "Clegg-Kraynok, M., Barnovsky, L., & Zhou, E. S. (2023). Real, misreported, and backfilled adherence with paper sleep diaries. Sleep Medicine, 107, 31–35.",
    url: "https://doi.org/10.1016/j.sleep.2023.04.011",
  },
  {
    id: "cohen2022",
    cite: "Cohen et al., 2022",
    apa: "Cohen, D. J., Wyte-Lake, T., Canfield, S. M., Hall, J. D., Steege, L., Wareg, N. K., & Koopman, R. J. (2022). Impact of home blood pressure data visualization on hypertension medical decision making in primary care. Annals of Family Medicine, 20(4), 305–311.",
    url: "https://doi.org/10.1370/afm.2820",
  },
  {
    id: "drake2013",
    cite: "Drake et al., 2013",
    apa: "Drake, C., Roehrs, T., Shambroom, J., & Roth, T. (2013). Caffeine effects on sleep taken 0, 3, or 6 hours before going to bed. Journal of Clinical Sleep Medicine, 9(11), 1195–1200.",
    url: "https://doi.org/10.5664/jcsm.3170",
  },
  {
    id: "horwitz2023",
    cite: "Horwitz et al., 2023",
    apa: "Horwitz, A. G., Zhao, Z., & Sen, S. (2023). Peak-end bias in retrospective recall of depressive symptoms on the PHQ-9. Psychological Assessment, 35(4), 378–381.",
    url: "https://doi.org/10.1037/pas0001219",
  },
  {
    id: "koffel2018",
    cite: "Koffel et al., 2018",
    apa: "Koffel, E., Bramoweth, A. D., & Ulmer, C. S. (2018). Increasing access to and utilization of cognitive behavioral therapy for insomnia (CBT-I): A narrative review. Journal of General Internal Medicine, 33(6), 955–962.",
    url: "https://doi.org/10.1007/s11606-018-4390-1",
  },
  {
    id: "mindlis2026",
    cite: "Mindlis et al., 2026",
    apa: "Mindlis, I., Reid, M. C., & Rodebaugh, T. L. (2026). Recall bias affects pain and depression assessment in multimorbidity: A pilot study. Primary Health Care Research & Development, 27, e73.",
    url: "https://doi.org/10.1017/S1463423626101406",
  },
  {
    id: "morin2024",
    cite: "Morin et al., 2024",
    apa: "Morin, C. M., Vézina-Im, L.-A., Chen, S.-J., Ivers, H., Carney, C. E., Chaput, J.-P., Dang-Vu, T. T., Davidson, J. R., Belleville, G., Lorrain, D., Horn, O., Robillard, R., & Canadian Sleep Research Consortium. (2024). Prevalence of insomnia and use of sleep aids among adults in Canada. Sleep Medicine, 124, 338–345.",
    url: "https://doi.org/10.1016/j.sleep.2024.09.044",
  },
  {
    id: "ontario2025",
    cite: "Ontario Health, 2025",
    apa: "Ontario Health. (2025). Insomnia disorder: Care for adults [Quality standard].",
    url: "https://ontariohealth.ca/content/dam/ontariohealth/documents/filter-list/qs/qs-insomnia-disorder-en.pdf",
  },
];

export const refById = Object.fromEntries(REFS.map((r) => [r.id, r]));
