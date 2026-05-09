# Keyword Research Tool API

## Overview

This project provides a comprehensive API for a keyword research tool built with Node.js and Express.js. It includes endpoints for keyword research, blog management, forum interactions, and admin functionalities. The API supports keyword analysis, scraping keyword suggestions from multiple search engines, blog creation and management, forum post and comment interactions, and secure admin operations for user and content management. It is secured with authentication, rate limiting, and security headers, and includes image processing and activity logging.

## Features

- **Keyword Research**:
  - Fetch keyword volume data using the Keywords Everywhere API.
  - Analyze keywords for volume, difficulty, spam risk, and search intent using Google Gemini AI.
  - Scrape keyword suggestions from Google, Bing, and Yahoo.
- **Blog Management**: Create, update, delete, and retrieve blog posts with image processing, and generate sitemaps for SEO.
- **Forum Interactions**: Create, edit, delete, and react to posts and comments, with notification support and admin moderation.
- **Admin Functionalities**: Manage users, blog counts, blog posts, ads.txt files, and moderate forum content.
- **Security**: Includes JWT authentication, rate limiting, security headers via Helmet, and DOM sanitization for forum content.
- **Image Processing**: Supports image uploads with resizing for blogs and forum posts using Sharp.
- **Activity Logging**: Logs user activities for keyword research and forum interactions.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (for User, Blog, Post, Notification, and UserActivity models)
- npm or yarn for package management
- API keys for:
  - Keywords Everywhere (`KEYWORDS_EVERYWHERE_API_KEY`)
  - Google Gemini AI (`GEMINI_API_KEY`)

## Installation

1. **Clone the Repository**:
   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Set Up Environment Variables**:
   Create a `.env` file in the root directory and add the following:
   ```bash
   MONGODB_URI=<your-mongodb-connection-string>
   JWT_SECRET=<your-jwt-secret>
   KEYWORDS_EVERYWHERE_API_KEY=<your-keywords-everywhere-api-key>
   GEMINI_API_KEY=<your-google-gemini-api-key>
   ```

4. **Start the Server**:
   ```bash
   npm start
   ```

## API Endpoints

### Base URL
`https://<your-domain>/api`

### Authentication
- Admin endpoints (`/admin/*`) and certain forum endpoints require a valid JWT token. Admin routes further require `isAdmin: true` in the User model.
- Forum endpoints use `isAuthenticated` middleware for JWT verification and `isAdmin` for admin privileges.
- Keyword research endpoints are public but log user activity via headers (`x-user-id`, `x-user-name`).

### Keyword Research Endpoints (`/api`)

#### 1. Fetch Keyword Volume (Keywords Everywhere)
- **Route**: `POST /keyword-Everywhere-Volume`
- **Description**: Fetches keyword volume data using the Keywords Everywhere API. Logs user activity.
- **Access**: Public
- **Request Headers**:
  - `x-user-id`: User ID (optional, for logging)
  - `x-user-name`: User name (optional, for logging)
- **Request Body**:
  ```json
  {
    "keywords": ["keyword1", "keyword2"],
    "country": "us",
    "currency": "USD"
  }
  ```
- **Response**:
  ```json
  {
    "data": { ... } // Keywords Everywhere API response
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Invalid or missing keywords array.
  - `500 Internal Server Error`: Server-side error or API failure.

#### 2. Analyze Keyword
- **Route**: `POST /analyze-keyword`
- **Description**: Analyzes a single keyword for volume, difficulty, spam risk, and search intent using Google Gemini AI, and scrapes related keyword suggestions from Google.
- **Access**: Public
- **Request Body**:
  ```json
  {
    "keyword": "example keyword"
  }
  ```
- **Response**:
  ```json
  {
    "analysisResult": {
      "keyword": "example keyword",
      "keyword_Volume": 5000,
      "keyword_Difficulty": "45.00%",
      "spamRiskScore": "23.45",
      "searchIntent": "informational"
    },
    "scrapedKeywords": ["example keyword suggestion 1", "example keyword suggestion 2", ...]
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Keyword is required.
  - `500 Internal Server Error`: Failed to fetch keyword details or scrape keywords.

#### 3. Scrape Keywords
- **Route**: `GET /scraper/scrape`
- **Description**: Scrapes keyword suggestions from the specified search engine (Google, Bing, or Yahoo). Logs user activity.
- **Access**: Public
- **Query Parameters**:
  - `engine`: Search engine (`google`, `bing`, or `yahoo`)
- **Request Headers**:
  - `x-user-id`: User ID (optional, for logging)
  - `x-user-name`: User name (optional, for logging)
- **Response**:
  ```json
  [
    "suggestion1",
    "suggestion2",
    ...
  ]
  ```
- **Error Responses**:
  - `400 Bad Request`: Invalid or missing search engine.
  - `500 Internal Server Error`: Server-side error or scraping failure.

### Blog Endpoints (`/api/blogs`)

#### 1. Get All Published Blogs
- **Route**: `GET /blogs`
- **Description**: Retrieves all published blog posts, sorted by creation date (newest first).
- **Access**: Public
- **Response**:
  ```json
  [
    {
      "title": "Blog Title",
      "shortDescription": "Description",
      "images": { "original": "...", "hero": "...", "thumbnail": "..." },
      "slug": "blog-slug",
      "publishedBy": "Author Name",
      "publisherLinkedIn": "https://linkedin.com/...",
      "createdAt": "2025-04-06T00:00:00.000Z"
    },
    ...
  ]
  ```
- **Error Responses**:
  - `500 Internal Server Error`: Server-side error.

#### 2. Generate Sitemap
- **Route**: `GET /blogs/sitemap.xml`
- **Description**: Generates an XML sitemap including static pages and published blog posts.
- **Access**: Public
- **Response**: XML content with URLs, last modified dates, change frequency, and priority.
- **Error Responses**:
  - `500 Internal Server Error`: Server-side error.

#### 3. Get Single Blog by Slug
- **Route**: `GET /blogs/:slug`
- **Description**: Retrieves a single published blog post by its slug, including author details.
- **Access**: Public
- **Response**:
  ```json
  {
    "title": "Blog Title",
    "metaTitle": "Meta Title",
    "shortDescription": "Description",
    "metaDescription": "Meta Description",
    "content": "Blog content",
    "images": { "original": "...", "hero": "...", "thumbnail": "..." },
    "imageAlt": "Image alt text",
    "author": { "name": "Author Name" },
    "slug": "blog-slug",
    "tags": ["tag1", "tag2"],
    "metaKeywords": ["keyword1", "keyword2"],
    "createdAt": "2025-04-06T00:00:00.000Z",
    "publishedBy": "Author Name",
    "publisherLinkedIn": "https://linkedin.com/..."
  }
  ```
- **Error Responses**:
  - `404 Not Found`: Blog not found or not published.
  - `500 Internal Server Error`: Server-side error.

#### 4. Create Blog Post
- **Route**: `POST /blogs`
- **Description**: Creates a new blog post with optional image upload or URL. Requires admin access.
- **Access**: Private (Admin only)
- **Request Body** (multipart/form-data or JSON):
  - `title`: Blog title (required)
  - `metaTitle`: Meta title for SEO (optional)
  - `slug`: Unique slug (required)
  - `topic`: Blog topic (required)
  - `shortDescription`: Short description (required)
  - `metaDescription`: Meta description for SEO (optional)
  - `content`: Blog content (required)
  - `image`: Image file (optional, max 5MB)
  - `imageUrl`: External image URL (optional)
  - `imageAlt`: Image alt text (optional)
  - `tags`: JSON string of tags (optional)
  - `metaKeywords`: JSON string of keywords (optional)
  - `published`: Boolean as string ("true" or "false") (optional, defaults to true)
  - `publishedBy`: Publisher name (required)
  - `publisherLinkedIn`: Publisher's LinkedIn URL (optional)
- **Response**:
  ```json
  {
    "message": "Blog created successfully",
    "blog": { ... }
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Missing required fields, slug already exists, invalid image URL, or invalid file type.
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: Admin access required.
  - `500 Internal Server Error`: Server-side error or image processing failure.

#### 5. Delete Blog Post
- **Route**: `DELETE /blogs/:id`
- **Description**: Deletes a blog post by ID and removes associated images. Requires admin access.
- **Access**: Private (Admin only)
- **Response**:
  ```json
  {
    "message": "Blog deleted successfully"
  }
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: Admin access required.
  - `404 Not Found`: Blog not found.
  - `500 Internal Server Error`: Server-side error.

### Forum Endpoints (`/api/forum`)

#### 1. Get All Posts
- **Route**: `GET /posts`
- **Description**: Retrieves all published, admin-checked posts with optional sorting and filtering.
- **Access**: Public
- **Query Parameters**:
  - `sort`: Sort order (`newest`)
  - `time`: Filter by time (`all`, `today`)
  - `search`: Search by title (case-insensitive)
- **Response**:
  ```json
  [
    {
      "_id": "post-id",
      "title": "Post Title",
      "content": "Post content",
      "author": { "username": "User", "profileImage": "..." },
      ...
    },
    ...
  ]
  ```
- **Error Responses**:
  - `500 Internal Server Error`: Server-side error.

#### 2. Get Single Post
- **Route**: `GET /posts/:id`
- **Description**: Retrieves a single published post by ID with author details.
- **Access**: Public
- **Response**:
  ```json
  {
    "_id": "post-id",
    "title": "Post Title",
    "content": "Post content",
    "author": { "username": "User", "profileImage": "..." },
    ...
  }
  ```
- **Error Responses**:
  - `404 Not Found`: Post not found or is a draft.
  - `500 Internal Server Error`: Server-side error.

#### 3. Get Notifications
- **Route**: `GET /notifications`
- **Description**: Retrieves up to 50 notifications for the authenticated user, sorted by creation date.
- **Access**: Private
- **Response**:
  ```json
  [
    {
      "_id": "notification-id",
      "userId": "user-id",
      "message": "Notification message",
      "postId": "post-id",
      "isRead": false,
      "createdAt": "2025-04-06T00:00:00.000Z"
    },
    ...
  ]
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `500 Internal Server Error`: Server-side error.

#### 4. Get Unread Notification Count
- **Route**: `GET /notifications/unread-count`
- **Description**: Retrieves the count of unread notifications for the authenticated user.
- **Access**: Private
- **Response**:
  ```json
  {
    "unreadCount": 5
  }
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `500 Internal Server Error`: Server-side error.

#### 5. Mark Notifications as Read
- **Route**: `PUT /notifications/mark-read`
- **Description**: Marks all unread notifications for the authenticated user as read.
- **Access**: Private
- **Response**:
  ```json
  {
    "message": "Notifications marked as read",
    "modifiedCount": 5
  }
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `500 Internal Server Error`: Server-side error.

#### 6. Create Post
- **Route**: `POST /posts`
- **Description**: Creates a new forum post with optional image or video upload.
- **Access**: Private
- **Request Body** (multipart/form-data):
  - `title`: Post title (required)
  - `content`: Post content (required for HTML posts)
  - `contentType`: Type (`html`, `image`, `video`) (optional, defaults to `html`)
  - `username`: Username (required)
  - `image`: Image or video file (optional, max 5MB)
- **Response**:
  ```json
  {
    "_id": "post-id",
    "title": "Post Title",
    "content": "Post content",
    ...
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Missing required fields, invalid file type, or missing media for image/video posts.
  - `401 Unauthorized`: No user authenticated.
  - `500 Internal Server Error`: Server-side error.

#### 7. Save Draft Post
- **Route**: `POST /posts/draft`
- **Description**: Saves a draft forum post with optional image or video upload.
- **Access**: Private
- **Request Body** (multipart/form-data):
  - `title`: Post title (optional, defaults to "Untitled Draft")
  - `content`: Post content (optional)
  - `contentType`: Type (`html`, `image`, `video`) (optional, defaults to `html`)
  - `image`: Image or video file (optional, max 5MB)
- **Response**:
  ```json
  {
    "_id": "post-id",
    "title": "Draft Title",
    "content": "Draft content",
    "isDraft": true,
    ...
  }
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `500 Internal Server Error`: Server-side error.

#### 8. React to Post
- **Route**: `POST /posts/:id/react`
- **Description**: Adds or updates a reaction (like, love, laugh, wow, angry, sad) to a post.
- **Access**: Private
- **Request Body**:
  ```json
  {
    "reactionType": "like"
  }
  ```
- **Response**:
  ```json
  {
    "reactions": { "like": 1, "love": 0, ... },
    "userReaction": "like"
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Invalid reaction type.
  - `401 Unauthorized`: No user authenticated.
  - `404 Not Found`: Post not found or is a draft.
  - `500 Internal Server Error`: Server-side error.

#### 9. Add Comment
- **Route**: `POST /posts/:id/comments`
- **Description**: Adds a comment to a post with optional image and parent comment ID for replies.
- **Access**: Private
- **Request Body**:
  ```json
  {
    "content": "Comment text",
    "image": "Image URL",
    "parentId": "parent-comment-id"
  }
  ```
- **Response**:
  ```json
  {
    "message": "Comment added",
    "comment": { ... }
  }
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `404 Not Found`: Post not found or is a draft.
  - `500 Internal Server Error`: Server-side error.

#### 10. Like Comment
- **Route**: `POST /posts/:id/comments/:commentId/like`
- **Description**: Likes a comment on a post.
- **Access**: Private
- **Response**:
  ```json
  {
    "message": "Comment liked",
    "comment": { ... }
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Already liked.
  - `401 Unauthorized`: No user authenticated.
  - `404 Not Found`: Post or comment not found.
  - `500 Internal Server Error`: Server-side error.

#### 11. Unlike Comment
- **Route**: `POST /posts/:id/comments/:commentId/unlike`
- **Description**: Removes a like from a comment.
- **Access**: Private
- **Response**:
  ```json
  {
    "message": "Comment unliked",
    "comment": { ... }
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Not liked.
  - `401 Unauthorized`: No user authenticated.
  - `404 Not Found`: Post or comment not found.
  - `500 Internal Server Error`: Server-side error.

#### 12. Dislike Comment
- **Route**: `POST /posts/:id/comments/:commentId/dislike`
- **Description**: Dislikes a comment on a post.
- **Access**: Private
- **Response**:
  ```json
  {
    "message": "Comment disliked",
    "comment": { ... }
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Already disliked.
  - `401 Unauthorized`: No user authenticated.
  - `404 Not Found`: Post or comment not found.
  - `500 Internal Server Error`: Server-side error.

#### 13. Undislike Comment
- **Route**: `POST /posts/:id/comments/:commentId/undislike`
- **Description**: Removes a dislike from a comment.
- **Access**: Private
- **Response**:
  ```json
  {
    "message": "Comment undisliked",
    "comment": { ... }
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Not disliked.
  - `401 Unauthorized`: No user authenticated.
  - `404 Not Found`: Post or comment not found.
  - `500 Internal Server Error`: Server-side error.

#### 14. Edit Comment
- **Route**: `PUT /posts/:postId/comments/:commentId`
- **Description**: Edits a comment's content (by owner or admin). Sanitizes content to prevent XSS.
- **Access**: Private
- **Request Body**:
  ```json
  {
    "content": "Updated comment text"
  }
  ```
- **Response**:
  ```json
  {
    "message": "Comment updated successfully",
    "content": "Updated comment text"
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Missing or invalid content.
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: User is not comment owner or admin.
  - `404 Not Found`: Post or comment not found.
  - `500 Internal Server Error`: Server-side error.

#### 15. Delete Comment
- **Route**: `DELETE /posts/:postId/comments/:commentId`
- **Description**: Deletes a comment and its replies (by owner or admin).
- **Access**: Private
- **Response**:
  ```json
  {
    "message": "Comment deleted successfully"
  }
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: User is not comment owner or admin.
  - `404 Not Found`: Post or comment not found.
  - `500 Internal Server Error`: Server-side error.

#### 16. Get User Activity
- **Route**: `GET /user-activity`
- **Description**: Retrieves posts authored, commented on, or liked by the authenticated user.
- **Access**: Private
- **Response**:
  ```json
  [
    {
      "id": "post-id",
      "title": "Post Title",
      "content": "Post content",
      "likes": 5,
      "comments": 3,
      "shares": 0,
      "isUserPost": true,
      "isLikedByUser": false,
      "userComments": [{ "id": "comment-id", "text": "Comment text" }, ...]
    },
    ...
  ]
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `500 Internal Server Error`: Server-side error.

### Admin Endpoints (`/api/admin`)

#### 1. Get All Users
- **Route**: `GET /admin/users`
- **Description**: Retrieves a list of all users with their first name, last name, email, and username.
- **Access**: Private (Admin only)
- **Rate Limit**: 100 requests per 15 minutes per IP
- **Response**:
  ```json
  {
    "userCount": 10,
    "users": [
      { "firstName": "John", "lastName": "Doe", "email": "john@example.com", "username": "johndoe" },
      ...
    ]
  }
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: Admin access required.
  - `429 Too Many Requests`: Rate limit exceeded.
  - `500 Internal Server Error`: Server-side error.

#### 2. Get Blog Counts
- **Route**: `GET /admin/blogs/count`
- **Description**: Retrieves the count of published, draft, and total blog posts.
- **Access**: Private (Admin only)
- **Rate Limit**: 100 requests per 15 minutes per IP
- **Response**:
  ```json
  {
    "publishedCount": 50,
    "draftCount": 20,
    "totalCount": 70
  }
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: Admin access required.
  - `429 Too Many Requests`: Rate limit exceeded.
  - `500 Internal Server Error`: Server-side error.

#### 3. Update Blog Post
- **Route**: `PUT /admin/blogs/:slug`
- **Description**: Updates a blog post identified by its slug. Supports updating title, meta data, content, tags, and images (via upload or URL).
- **Access**: Private (Admin only)
- **Rate Limit**: 100 requests per 15 minutes per IP
- **Request Body** (multipart/form-data or JSON):
  - `title`: Blog title (optional)
  - `metaTitle`: Meta title for SEO (optional)
  - `slug`: New slug for the blog (optional)
  - `topic`: Blog topic (optional)
  - `shortDescription`: Short description (optional)
  - `metaDescription`: Meta description for SEO (optional)
  - `content`: Blog content (optional)
  - `image`: Image file (optional, max 5MB)
  - `imageUrl`: External image URL (optional)
  - `imageAlt`: Image alt text (optional)
  - `tags`: JSON string of tags (optional)
  - `metaKeywords`: JSON string of keywords (optional)
  - `published`: Boolean as string ("true" or "false") (optional)
  - `publishedBy`: Publisher name (optional)
  - `publisherLinkedIn`: Publisher's LinkedIn URL (optional)
- **Response**:
  ```json
  {
    "message": "Blog updated successfully",
    "blog": { ... }
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Invalid image URL, slug already exists, or invalid file type.
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: Admin access required.
  - `404 Not Found`: Blog not found.
  - `429 Too Many Requests`: Rate limit exceeded.
  - `500 Internal Server Error`: Server-side error or image processing failure.

#### 4. Upload ads.txt
- **Route**: `POST /admin/upload-ads-txt`
- **Description**: Uploads an ads.txt file, overwriting the existing one. Only `.txt` files up to 1MB are allowed.
- **Access**: Private (Admin only)
- **Rate Limit**: 100 requests per 15 minutes per IP
- **Request Body** (multipart/form-data):
  - `adsTxt`: Text file (required)
- **Response**:
  ```json
  {
    "message": "ads.txt uploaded successfully"
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: No file uploaded or invalid file type.
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: Admin access required.
  - `429 Too Many Requests`: Rate limit exceeded.
  - `500 Internal Server Error`: Server-side error.

#### 5. Get Unchecked Posts
- **Route**: `GET /admin/posts`
- **Description**: Retrieves all unchecked forum posts for admin review.
- **Access**: Private (Admin only)
- **Response**:
  ```json
  [
    {
      "_id": "post-id",
      "title": "Post Title",
      "content": "Post content",
      ...
    },
    ...
  ]
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: Admin access required.
  - `500 Internal Server Error`: Server-side error.

#### 6. Approve Post
- **Route**: `PUT /admin/posts/:id/check`
- **Description**: Approves a forum post and notifies the author.
- **Access**: Private (Admin only)
- **Response**:
  ```json
  {
    "message": "Post approved successfully",
    "post": { ... }
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Post already checked.
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: Admin access required.
  - `404 Not Found`: Post not found.
  - `500 Internal Server Error`: Server-side error.

#### 7. Delete Post
- **Route**: `DELETE /posts/:id`
- **Description**: Deletes a forum post and notifies the author.
- **Access**: Private (Admin only)
- **Response**:
  ```json
  {
    "message": "Post deleted successfully"
  }
  ```
- **Error Responses**:
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: Admin access required.
  - `404 Not Found`: Post not found.
  - `500 Internal Server Error`: Server-side error.

#### 8. Edit Post
- **Route**: `PUT /forum/edit/:id`
- **Description**: Edits a forum post's title, content, or image (admin only).
- **Access**: Private (Admin only)
- **Request Body** (multipart/form-data):
  - `title`: Post title (required)
  - `content`: Post content (optional)
  - `contentType`: Type (`html`, `image`, `video`) (optional)
  - `username`: Username (required)
  - `image`: Image or video file (optional, max 5MB)
- **Response**:
  ```json
  {
    "message": "Post updated successfully",
    "post": { ... }
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Missing required fields or invalid file type.
  - `401 Unauthorized`: No user authenticated.
  - `403 Forbidden`: Admin access required.
  - `404 Not Found`: Post not found.
  - `500 Internal Server Error`: Server-side error.

## Middleware

- **Authentication**: Uses `protect`, `isAuthenticated`, and `admin`/`isAdmin` middleware for JWT verification and admin privileges.
- **Rate Limiting**: Admin routes are limited to 100 requests per 15 minutes per IP via `express-rate-limit`.
- **Security**: `helmet` middleware enhances security with HTTP headers; `DOMPurify` sanitizes forum content to prevent XSS.
- **File Uploads**: `multer` handles image, video, and text file uploads with specific configurations for storage, filtering, and size limits.
- **Image Processing**: `sharp` resizes uploaded images for blogs (hero: 1600x900, thumbnail: 400x400) and handles forum media uploads.
- **Activity Logging**: Keyword research and forum routes log user activity to the `UserActivity` model.

## Directory Structure

```
project-root/
├── Uploads/
│   ├── blogs_image/        # Blog images
│   ├── forum/             # Forum post images and videos
├── models/                 # Mongoose models
│   ├── User.js
│   ├── Blog.js
│   ├── Post.js
│   ├── Notification.js
│   ├── UserActivity.js
├── middlewares/            # Custom middleware
│   ├── authMiddleware.js
├── routes/                 # API routes
│   ├── keywords.js         # Keyword research routes
│   ├── blogs.js            # Blog routes
│   ├── forum.js            # Forum routes
│   ├── admin.js            # Admin routes
│   ├── scraper.js          # Keyword scraping routes
├── controllers/            # Controller logic
│   ├── gooleScraperController.js
│   ├── bingScrapperController.js
│   ├── yahooScrapperController.js
├── .env                    # Environment variables
├── package.json
└── server.js               # Main server file
```

## Dependencies

- `express`: Web framework
- `express-async-handler`: Handles async errors in routes
- `express-rate-limit`: Rate limiting middleware
- `helmet`: Security headers
- `multer`: File upload handling
- `sharp`: Image processing
- `mongoose`: MongoDB ORM
- `node-fetch`: HTTP requests for Keywords Everywhere API
- `@google/generative-ai`: Google Gemini AI for keyword analysis
- `axios`: HTTP requests for keyword scraping
- `jsonwebtoken`: JWT authentication
- `dompurify`: XSS sanitization for forum content
- `jsdom`: DOM manipulation for sanitization
- `dotenv`: Environment variable management

## Contributing

Contributions are welcome! Please submit a pull request or open an issue for bugs, features, or improvements.

## License

This project is licensed under the MIT License.