# Word to XML Converter

A modern web application that converts Microsoft Word documents (.docx) to structured XML format.

## Features

- **Drag & Drop Upload**: Modern file upload interface with progress tracking
- **Real-time Conversion**: Fast Word to XML conversion using Mammoth.js
- **Structured Output**: Properly formatted XML with headings, paragraphs, lists, and tables
- **Download & Preview**: Preview XML in browser or download as file
- **Conversion History**: Track all your conversions with timestamps
- **Responsive Design**: Modern UI built with React and Tailwind CSS

## Tech Stack

### Frontend
- React 18
- Tailwind CSS
- React Router
- Axios for API calls
- React Dropzone for file uploads

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- Mammoth.js for Word document parsing
- Multer for file uploads
- CORS for cross-origin requests

## Project Structure

```
word-to-xml-converter/
├── frontend/           # React application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── backend/            # Node.js API server
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── package.json
└── README.md
```

## Quick Start

### Backend Setup
```bash
cd backend
npm install
npm start
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## Conversion Roadmap

This project follows a phased development approach:

1. **Phase 1**: Basic text extraction and simple XML structure
2. **Phase 2**: Improved parsing with proper headings, lists, and paragraphs
3. **Phase 3**: Advanced features like tables, images, and formatting
4. **Phase 4**: Production-ready with validation and scaling
5. **Phase 5**: Enterprise features with custom schemas

## API Endpoints

- `POST /api/convert` - Convert Word document to XML
- `GET /api/history` - Get conversion history
- `GET /api/download/:id` - Download converted XML file

## License

MIT License