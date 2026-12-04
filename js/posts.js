/*
 * 文章清单。
 * 新增文章时，在数组里加一条，然后把 HTML 放进 posts/ 目录。
 * 字段：title 标题 / slug 文件名（不含 .html）/ date 日期 / tags 标签 / excerpt 摘要
 * 顺序不用管，页面会按日期倒序排。
 */
window.POSTS = [
    {
        title: '评论区折腾记',
        slug: 'comment-system',
        date: '2026-12-05',
        tags: ['博客', '前端', '踩坑'],
        excerpt: 'utterances 白屏、giscus 发不出去，折腾半天才发现是 Steam++ 的 hosts 加速把 GitHub 指到了本机。'
    },
    {
        title: '你好，世界',
        slug: 'hello-world',
        date: '2026-12-05',
        tags: ['随笔', '开始'],
        excerpt: '新家落成。这里会放一些逆向、免杀和踩过的坑，也会放一些没什么用的碎碎念。'
    }
];
