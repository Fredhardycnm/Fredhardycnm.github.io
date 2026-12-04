/* 站点配置：改这里，所有页面的侧边栏跟着变 */
window.SITE = {
    title: '夕颜韵白',
    subtitle: '记录 · 逆向 · 安全',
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

    // 评论：auto = 配了 Twikoo 就用 Twikoo，否则用 utterances（GitHub Issues）
    comments: {
        provider: 'auto',                             // auto | twikoo | utterances | giscus | none
        repo: 'Fredhardycnm/Fredhardycnm.github.io',
        issueTerm: 'pathname',                        // pathname | url | title | og:title
        theme: 'github-light'
    },

    // Twikoo 后端（国内访问最稳的方案，部署步骤见 README）
    // 部署完把 envId 填成 https://<你的站点>.netlify.app/.netlify/functions/twikoo
    twikoo: {
        envId: '',
        lang: 'zh-CN'
    },

    // 想换成 giscus（评论区在 Discussions 里）就把上面 provider 改成 giscus 并填下面两项
    giscus: {
        repo: 'Fredhardycnm/Fredhardycnm.github.io',
        repoId: '',
        category: 'Announcements',
        categoryId: '',
        mapping: 'pathname',
        theme: 'light',
        lang: 'zh-CN'
    }
};
