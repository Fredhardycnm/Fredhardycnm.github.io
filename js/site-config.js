/* 站点配置：改这里，所有页面的侧边栏跟着变 */
window.SITE = {
    title: '夕颜韵白',
    subtitle: '记录 · 逆向 · 安全',
    motto: '先让它跑起来，再让它跑对。',
    badge: 'AI 含量 1024%',
    avatar: 'images/12OIP-C.jpg',
    description: '那些滑溜溜和黏糊糊的东西，带你来到了这世界的角落。',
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
