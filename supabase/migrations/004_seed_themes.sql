-- 004_seed_themes.sql
-- Seed 10 default free themes

INSERT INTO public.themes (name, slug, category, config, is_premium, sort_order) VALUES
(
    'Clean Slate',
    'clean-slate',
    'minimal',
    '{"layout":"stack","contentWidth":"medium","contentAlignment":"center","spacing":"normal","colors":{"background":"#ffffff","backgroundType":"solid","text":"#1a1a1a","textSecondary":"#6b7280","accent":"#3b82f6","buttonBg":"#1a1a1a","buttonText":"#ffffff","buttonHoverBg":"#374151"},"typography":{"fontFamily":"Inter","titleSize":1.5,"bioSize":1,"linkSize":1,"fontWeight":500},"buttons":{"style":"filled","borderRadius":12,"borderWidth":0,"borderColor":"transparent","shadow":"sm","padding":"normal"},"avatar":{"size":"lg","shape":"circle","border":false,"borderColor":"transparent"},"animations":{"pageEntrance":"fade","linkHover":"lift","backgroundAnimation":"none"},"socialIcons":{"style":"minimal","position":"bottom","size":"md"}}'::jsonb,
    FALSE,
    1
),
(
    'Midnight',
    'midnight',
    'dark',
    '{"layout":"stack","contentWidth":"medium","contentAlignment":"center","spacing":"normal","colors":{"background":"#0f172a","backgroundType":"solid","text":"#f8fafc","textSecondary":"#94a3b8","accent":"#6366f1","buttonBg":"#1e293b","buttonText":"#f8fafc","buttonHoverBg":"#334155"},"typography":{"fontFamily":"Inter","titleSize":1.5,"bioSize":1,"linkSize":1,"fontWeight":500},"buttons":{"style":"filled","borderRadius":12,"borderWidth":1,"borderColor":"#334155","shadow":"none","padding":"normal"},"avatar":{"size":"lg","shape":"circle","border":true,"borderColor":"#6366f1"},"animations":{"pageEntrance":"fade","linkHover":"glow","backgroundAnimation":"none"},"socialIcons":{"style":"filled","position":"bottom","size":"md"}}'::jsonb,
    FALSE,
    2
),
(
    'Sunset Glow',
    'sunset-glow',
    'colorful',
    '{"layout":"stack","contentWidth":"medium","contentAlignment":"center","spacing":"normal","colors":{"background":"linear-gradient(135deg, #f97316, #ec4899)","backgroundType":"gradient","text":"#ffffff","textSecondary":"#fde68a","accent":"#fbbf24","buttonBg":"rgba(255,255,255,0.2)","buttonText":"#ffffff","buttonHoverBg":"rgba(255,255,255,0.3)"},"typography":{"fontFamily":"Inter","titleSize":1.5,"bioSize":1,"linkSize":1,"fontWeight":600},"buttons":{"style":"ghost","borderRadius":16,"borderWidth":1,"borderColor":"rgba(255,255,255,0.3)","shadow":"none","padding":"normal"},"avatar":{"size":"lg","shape":"circle","border":true,"borderColor":"#ffffff"},"animations":{"pageEntrance":"slide-up","linkHover":"scale","backgroundAnimation":"gradient-shift"},"socialIcons":{"style":"filled","position":"bottom","size":"md"}}'::jsonb,
    FALSE,
    3
),
(
    'Ocean Breeze',
    'ocean-breeze',
    'minimal',
    '{"layout":"stack","contentWidth":"medium","contentAlignment":"center","spacing":"relaxed","colors":{"background":"#e0f2fe","backgroundType":"solid","text":"#0c4a6e","textSecondary":"#0369a1","accent":"#0ea5e9","buttonBg":"#0284c7","buttonText":"#ffffff","buttonHoverBg":"#0369a1"},"typography":{"fontFamily":"Inter","titleSize":1.5,"bioSize":1,"linkSize":1,"fontWeight":500},"buttons":{"style":"filled","borderRadius":999,"borderWidth":0,"borderColor":"transparent","shadow":"sm","padding":"normal"},"avatar":{"size":"lg","shape":"circle","border":false,"borderColor":"transparent"},"animations":{"pageEntrance":"fade","linkHover":"lift","backgroundAnimation":"none"},"socialIcons":{"style":"minimal","position":"bottom","size":"md"}}'::jsonb,
    FALSE,
    4
),
(
    'Neon Pop',
    'neon-pop',
    'bold',
    '{"layout":"stack","contentWidth":"medium","contentAlignment":"center","spacing":"normal","colors":{"background":"#000000","backgroundType":"solid","text":"#ffffff","textSecondary":"#a3a3a3","accent":"#22c55e","buttonBg":"transparent","buttonText":"#22c55e","buttonHoverBg":"#22c55e"},"typography":{"fontFamily":"Inter","titleSize":1.75,"bioSize":1,"linkSize":1.125,"fontWeight":700},"buttons":{"style":"outlined","borderRadius":8,"borderWidth":2,"borderColor":"#22c55e","shadow":"none","padding":"normal"},"avatar":{"size":"lg","shape":"square","border":true,"borderColor":"#22c55e"},"animations":{"pageEntrance":"stagger","linkHover":"glow","backgroundAnimation":"none"},"socialIcons":{"style":"outlined","position":"bottom","size":"md"}}'::jsonb,
    FALSE,
    5
),
(
    'Pastel Dream',
    'pastel-dream',
    'artistic',
    '{"layout":"stack","contentWidth":"medium","contentAlignment":"center","spacing":"relaxed","colors":{"background":"linear-gradient(135deg, #fce7f3, #ede9fe)","backgroundType":"gradient","text":"#581c87","textSecondary":"#7e22ce","accent":"#c084fc","buttonBg":"#ffffff","buttonText":"#7e22ce","buttonHoverBg":"#f3e8ff"},"typography":{"fontFamily":"Inter","titleSize":1.5,"bioSize":1,"linkSize":1,"fontWeight":500},"buttons":{"style":"filled","borderRadius":999,"borderWidth":0,"borderColor":"transparent","shadow":"sm","padding":"spacious"},"avatar":{"size":"xl","shape":"circle","border":true,"borderColor":"#c084fc"},"animations":{"pageEntrance":"slide-up","linkHover":"scale","backgroundAnimation":"gradient-shift"},"socialIcons":{"style":"filled","position":"bottom","size":"md"}}'::jsonb,
    FALSE,
    6
),
(
    'Corporate Blue',
    'corporate-blue',
    'corporate',
    '{"layout":"stack","contentWidth":"medium","contentAlignment":"center","spacing":"normal","colors":{"background":"#ffffff","backgroundType":"solid","text":"#111827","textSecondary":"#6b7280","accent":"#2563eb","buttonBg":"#2563eb","buttonText":"#ffffff","buttonHoverBg":"#1d4ed8"},"typography":{"fontFamily":"Inter","titleSize":1.375,"bioSize":0.9375,"linkSize":1,"fontWeight":500},"buttons":{"style":"filled","borderRadius":8,"borderWidth":0,"borderColor":"transparent","shadow":"sm","padding":"normal"},"avatar":{"size":"md","shape":"circle","border":false,"borderColor":"transparent"},"animations":{"pageEntrance":"fade","linkHover":"lift","backgroundAnimation":"none"},"socialIcons":{"style":"minimal","position":"bottom","size":"sm"}}'::jsonb,
    FALSE,
    7
),
(
    'Forest',
    'forest',
    'dark',
    '{"layout":"stack","contentWidth":"medium","contentAlignment":"center","spacing":"normal","colors":{"background":"#14532d","backgroundType":"solid","text":"#f0fdf4","textSecondary":"#86efac","accent":"#eab308","buttonBg":"#166534","buttonText":"#f0fdf4","buttonHoverBg":"#15803d"},"typography":{"fontFamily":"Inter","titleSize":1.5,"bioSize":1,"linkSize":1,"fontWeight":500},"buttons":{"style":"filled","borderRadius":12,"borderWidth":1,"borderColor":"#166534","shadow":"none","padding":"normal"},"avatar":{"size":"lg","shape":"rounded","border":true,"borderColor":"#eab308"},"animations":{"pageEntrance":"fade","linkHover":"lift","backgroundAnimation":"none"},"socialIcons":{"style":"filled","position":"bottom","size":"md"}}'::jsonb,
    FALSE,
    8
),
(
    'Candy',
    'candy',
    'colorful',
    '{"layout":"stack","contentWidth":"medium","contentAlignment":"center","spacing":"relaxed","colors":{"background":"linear-gradient(135deg, #ec4899, #8b5cf6)","backgroundType":"gradient","text":"#ffffff","textSecondary":"#fde68a","accent":"#fbbf24","buttonBg":"rgba(255,255,255,0.9)","buttonText":"#7c3aed","buttonHoverBg":"#ffffff"},"typography":{"fontFamily":"Inter","titleSize":1.5,"bioSize":1,"linkSize":1,"fontWeight":600},"buttons":{"style":"filled","borderRadius":999,"borderWidth":0,"borderColor":"transparent","shadow":"md","padding":"spacious"},"avatar":{"size":"xl","shape":"circle","border":true,"borderColor":"#ffffff"},"animations":{"pageEntrance":"stagger","linkHover":"scale","backgroundAnimation":"gradient-shift"},"socialIcons":{"style":"filled","position":"bottom","size":"lg"}}'::jsonb,
    FALSE,
    9
),
(
    'Monochrome',
    'monochrome',
    'minimal',
    '{"layout":"stack","contentWidth":"narrow","contentAlignment":"left","spacing":"compact","colors":{"background":"#fafafa","backgroundType":"solid","text":"#171717","textSecondary":"#525252","accent":"#171717","buttonBg":"transparent","buttonText":"#171717","buttonHoverBg":"#f5f5f5"},"typography":{"fontFamily":"Inter","titleSize":1.75,"bioSize":1,"linkSize":0.9375,"fontWeight":400},"buttons":{"style":"outlined","borderRadius":0,"borderWidth":1,"borderColor":"#d4d4d4","shadow":"none","padding":"normal"},"avatar":{"size":"md","shape":"square","border":false,"borderColor":"transparent"},"animations":{"pageEntrance":"none","linkHover":"lift","backgroundAnimation":"none"},"socialIcons":{"style":"minimal","position":"top","size":"sm"}}'::jsonb,
    FALSE,
    10
);
