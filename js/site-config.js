/* 站点配置：改这里，所有页面的侧边栏跟着变 */
window.SITE = {
    title: '夕颜韵白',
    subtitle: '记录 · 逆向 · 安全',
    // 每次打开页面随机抽一条显示
    mottoList: [
        '攻城略地千里奔腾展 RT 雄姿，防守如山万钧雷霆铸 BT 铁壁。',
        '洞洞补补时时查查，处处谨谨慎慎；探探测测攻攻防防，年年岁岁安安全全。',
        'Live off the Land —— 靠山吃山，靠水吃水。',
        '过年大伙家里都吃什么馅的饺子呢？想吃 null 馅儿的饺子、error 馅儿的饺子和 NaN 馅儿的饺子。'
    ],
    badge: 'AI 含量 1024%',
    avatar: 'images/12OIP-C.jpg',
    description: '拆过一些程序，也踩过不少坑。',
    nav: [
        { name: '首页', url: 'index.html', icon: '◈' },
        { name: '归档', url: 'archive.html', icon: '≡' },
        { name: '导航', url: 'nav.html', icon: '⌘' },
        { name: '关于', url: 'about.html', icon: '☺' }
    ],
    socials: [
        { name: 'Bilibili', url: 'https://space.bilibili.com/2110419498', img: 'images/icons/bilibili.png' },
        { name: 'GitHub', url: 'https://github.com/Fredhardycnm', img: 'images/icons/github.png' },
        { name: '邮箱', url: 'mailto:fredhardycnm@outlook.com', img: 'images/icons/mail.png' }
    ],
    footer: '© 2026 夕颜韵白',

    // 评论：giscus（GitHub Discussions）| twikoo（国内可用）| utterances | none | auto
    comments: {
        provider: 'giscus',
        repo: 'Fredhardycnm/Fredhardycnm.github.io',
        issueTerm: 'pathname',                        // utterances 用
        theme: 'github-light'                         // utterances 用
    },

    // giscus：仓库必须开 Discussions，并装过 giscus App
    // categoryId 留空时会自动从 giscus 接口取，也可以去 https://giscus.app/zh-CN 生成后填死
    giscus: {
        repo: 'Fredhardycnm/Fredhardycnm.github.io',
        repoId: 'R_kgDOOdLung',
        category: 'General',
        categoryId: 'DIC_kwDOOdLuns4DMq6m',
        mapping: 'pathname',
        theme: 'light',
        lang: 'zh-CN'
    },

    // Twikoo 后端（国内访问最稳的方案，部署步骤见 README）
    twikoo: {
        envId: '',
        lang: 'zh-CN'
    },
};
