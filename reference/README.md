# Mẫu tham khảo cho website

`academicpages/` lưu mã nguồn và tài liệu đính kèm của các mẫu Academic Pages. Mở file trực tiếp trong editor để xem front matter, nội dung Markdown và thẻ Liquid. Jekyll bỏ qua thư mục `reference/` khi build website.

| Muốn viết | Mẫu để xem |
| --- | --- |
| Bài blog, bản nháp hoặc bài hẹn ngày | [Bài blog](academicpages/_posts/2012-08-14-blog-post-1.md), [bản nháp](academicpages/_drafts/post-draft.md), [bài hẹn ngày](academicpages/_posts/2199-01-01-future-post.md) |
| Trang dự án trong `_projects/` | [Mẫu Markdown](academicpages/_portfolio/portfolio-1.md), [mẫu HTML](academicpages/_portfolio/portfolio-2.html) |
| Publication có PDF, slide và BibTeX | [Mục publication](academicpages/_publications/2009-10-01-paper-title-number-1.md), [tệp đính kèm](academicpages/files/) |
| Trang CV, danh sách trang hoặc danh sách theo collection | [CV](academicpages/_pages/cv.md), [Page Archive](academicpages/_pages/page-archive.html), [Collection Archive](academicpages/_pages/collection-archive.html) |
| Cú pháp Markdown và cách tổ chức trang HTML | [Hướng dẫn Markdown](../_pages/markdown.md), [mẫu Archive Layout](../_pages/archive-layout-with-content.md) |

Khi dùng một mẫu, chép phần cần thiết vào collection tương ứng, điền thông tin thật, cập nhật link tệp đính kèm và kiểm tra trường `published` trước khi đăng. Hai dự án và bài blog đang dùng trong site là ví dụ về cấu trúc hiện tại.

Mẫu dự án gốc dùng `_portfolio/`. Website này dùng `_projects/` và tự gán collection theo thư mục, nên có thể bỏ dòng `collection: portfolio` khi chép mẫu.

[Ảnh Air Dark](../images/themes/homepage-air-dark.png) là mẫu màu nền cho chế độ tối của website.
