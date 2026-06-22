export interface Palette {
  bg: string;
  header: string;
  card: string;
  textPrimary: string;
  textSecondary: string;
  borderColor: string;
  accent: string;
  accentBg: string;
  accentHover: string;
  accentText: string;
  badgeBg: string;
  badgeText: string;
  statBg: string;
  inputBg: string;
  selectedTab: string;
}

export const THEMES: Record<string, { name: string; classes: Palette }> = {
  slate: {
    name: "Classic Charcoal",
    classes: {
      bg: "bg-slate-50",
      header: "bg-slate-900 text-white border-slate-800",
      card: "bg-white border-slate-200/80 hover:border-slate-400 shadow-[0_1px_3px_rgba(0,0,0,0.03)]",
      textPrimary: "text-slate-900",
      textSecondary: "text-slate-500",
      borderColor: "border-slate-200",
      accent: "bg-slate-900",
      accentBg: "bg-slate-100",
      accentHover: "hover:bg-slate-800",
      accentText: "text-white",
      badgeBg: "bg-slate-100",
      badgeText: "text-slate-705",
      statBg: "bg-white border-slate-200",
      inputBg: "bg-white border-slate-300 focus:border-slate-900 focus:ring-1 focus:ring-slate-900",
      selectedTab: "bg-white text-slate-900 shadow-sm"
    }
  },
  emerald: {
    name: "Forest Moss",
    classes: {
      bg: "bg-[#f4f7f4]",
      header: "bg-emerald-950 text-white border-emerald-900",
      card: "bg-white border-emerald-100 hover:border-emerald-300 shadow-[0_1px_3px_rgba(0,0,0,0.02)]",
      textPrimary: "text-emerald-950",
      textSecondary: "text-emerald-700",
      borderColor: "border-emerald-100",
      accent: "bg-emerald-800",
      accentBg: "bg-emerald-100/60",
      accentHover: "hover:bg-emerald-900",
      accentText: "text-white",
      badgeBg: "bg-emerald-50 border border-emerald-100",
      badgeText: "text-emerald-800",
      statBg: "bg-[#fafdf9] border-emerald-100",
      inputBg: "bg-white border-emerald-200 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600",
      selectedTab: "bg-teal-50 text-emerald-950 shadow-sm border border-emerald-250/30"
    }
  },
  nordic: {
    name: "Nordic Breeze",
    classes: {
      bg: "bg-[#f0f4f8]",
      header: "bg-[#0b2447] text-white border-sky-950",
      card: "bg-white border-sky-100 hover:border-sky-300 shadow-[0_1px_3px_rgba(0,0,0,0.02)]",
      textPrimary: "text-slate-900",
      textSecondary: "text-slate-500",
      borderColor: "border-sky-100",
      accent: "bg-sky-800",
      accentBg: "bg-sky-100/60",
      accentHover: "hover:bg-sky-900",
      accentText: "text-white",
      badgeBg: "bg-sky-50 border border-sky-100",
      badgeText: "text-sky-800",
      statBg: "bg-[#f8fbfd] border-sky-100",
      inputBg: "bg-white border-sky-200 focus:border-sky-600 focus:ring-1 focus:ring-sky-600",
      selectedTab: "bg-sky-50 text-sky-950 shadow-sm border border-sky-250/30"
    }
  },
  terracotta: {
    name: "Sienna Warmth",
    classes: {
      bg: "bg-[#faf6f1]",
      header: "bg-[#5c2c1e] text-orange-50 border-[#4a2217]",
      card: "bg-white border-orange-100 hover:border-orange-300 shadow-[0_1px_3px_rgba(0,0,0,0.02)]",
      textPrimary: "text-orange-950",
      textSecondary: "text-orange-850",
      borderColor: "border-orange-150/40",
      accent: "bg-[#af4a2e]",
      accentBg: "bg-[#fdf3ee]",
      accentHover: "hover:bg-[#913b23]",
      accentText: "text-white",
      badgeBg: "bg-[#fdf3ee] border border-orange-100",
      badgeText: "text-orange-900",
      statBg: "bg-[#fefbfa] border-orange-100",
      inputBg: "bg-white border-orange-200 focus:border-[#af4a2e] focus:ring-1 focus:ring-[#af4a2e]",
      selectedTab: "bg-orange-50 text-orange-950 shadow-sm border border-orange-250/30"
    }
  }
};
