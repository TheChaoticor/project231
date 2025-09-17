import React, { useState } from 'react';
import { BookOpen, ExternalLink, Grid, List, Linkedin, Instagram } from 'lucide-react';

interface Newsletter {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  url: string;
  category: string;
  pages: number;
  author: string;
  featured: boolean;
}

const newsletters: Newsletter[] = [
  
  {
    id: '1',
    title: 'ITER MUN',
    description: 'Dive into the MUN that surpassed every mun ever happened(almost)',
    thumbnail: 'https://drive.google.com/uc?export=view&id=1x0gy1s58BBMfRVFgKJQ9wh54OQWvPeoJ',
    url: 'https://heyzine.com/flip-book/002cb58191.html',
    category: 'Vocabulary',
    pages: 16,
    author: 'SOA English Team',
    featured: true
  },
  
];

function App() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const featuredNewsletters = newsletters.filter(newsletter => newsletter.featured);

  const handleNewsletterClick = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-red-600 to-red-700 p-2 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-black bg-clip-text text-transparent">
                SOA English Cafe
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'grid' 
                      ? 'bg-red-100 text-red-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Grid className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'list' 
                      ? 'bg-red-100 text-red-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-red-600 via-red-700 to-black text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-6xl font-bold mb-4">
            Master English with
            <span className="block text-red-200">Expert Newsletters</span>
          </h2>
          <p className="text-xl md:text-2xl text-red-100 mb-8 max-w-3xl mx-auto">
            Discover our curated collection of English learning newsletters designed to enhance your language skills.
          </p>
        </div>
      </section>

      {/* Featured Section */}
      {featuredNewsletters.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-8">Featured Newsletters</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredNewsletters.map((newsletter) => (
              <div
                key={newsletter.id}
                onClick={() => handleNewsletterClick(newsletter.url)}
                className="group bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 border border-gray-100 overflow-hidden"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={newsletter.thumbnail}
                    alt={newsletter.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      // Fallback to a placeholder if image fails to load
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://images.pexels.com/photos/256417/pexels-photo-256417.jpeg?auto=compress&cs=tinysrgb&w=400';
                    }}
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      Featured
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-red-600 text-sm font-medium">{newsletter.category}</span>
                    <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-red-600 transition-colors" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-red-600 transition-colors">
                    {newsletter.title}
                  </h4>
                  <p className="text-gray-600 mb-4 line-clamp-2">{newsletter.description}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>By {newsletter.author}</span>
                    <span>{newsletter.pages} pages</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-3xl font-bold text-gray-900">
            All Newsletters
            <span className="text-gray-500 text-lg font-normal ml-2">
              ({newsletters.length} {newsletters.length === 1 ? 'newsletter' : 'newsletters'})
            </span>
          </h3>
        </div>

        <div className={`grid gap-8 ${
          viewMode === 'grid' 
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
            : 'grid-cols-1'
        }`}>
          {newsletters.map((newsletter) => (
            <div
              key={newsletter.id}
              onClick={() => handleNewsletterClick(newsletter.url)}
              className={`group bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1 border border-gray-100 overflow-hidden ${
                viewMode === 'list' ? 'flex' : ''
              }`}
            >
              <div className={`relative overflow-hidden ${viewMode === 'list' ? 'w-48 flex-shrink-0' : ''}`}>
                <img
                  src={newsletter.thumbnail}
                  alt={newsletter.title}
                  className={`object-cover group-hover:scale-105 transition-transform duration-300 ${
                    viewMode === 'list' ? 'w-full h-full' : 'w-full h-48'
                  }`}
                  onError={(e) => {
                    // Fallback to a placeholder if image fails to load
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://images.pexels.com/photos/256417/pexels-photo-256417.jpeg?auto=compress&cs=tinysrgb&w=400';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <div className="p-6 flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-red-600 text-sm font-medium">{newsletter.category}</span>
                  <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-red-600 transition-colors" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-red-600 transition-colors">
                  {newsletter.title}
                </h4>
                <p className="text-gray-600 mb-4">{newsletter.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>By {newsletter.author}</span>
                  <span>{newsletter.pages} pages</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-black to-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="bg-gradient-to-r from-red-500 to-red-600 p-2 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold">SOA English Cafe</h3>
            </div>
            <p className="text-gray-400 mb-6">
              Empowering English learners with expert guidance and comprehensive learning materials.
            </p>
          </div>
          
          <div className="flex items-center justify-center space-x-6 mb-8">
            <a 
              href="https://linkedin.com/company/soa-english-cafe" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors group"
            >
              <div className="bg-gray-800 p-2 rounded-lg group-hover:bg-blue-600 transition-colors">
                <Linkedin className="h-5 w-5" />
              </div>
              <span>LinkedIn Community</span>
            </a>
            <a 
              href="https://instagram.com/soa_english_cafe" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors group"
            >
              <div className="bg-gray-800 p-2 rounded-lg group-hover:bg-pink-600 transition-colors">
                <Instagram className="h-5 w-5" />
              </div>
              <span>Instagram Updates</span>
            </a>
          </div>
          
          <div className="text-center">
            <p className="text-gray-500 text-sm">
              © 2025 SOA English Cafe. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;