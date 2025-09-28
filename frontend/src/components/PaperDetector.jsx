import React, { useEffect, useState } from "react";

const PaperDetector = () => {
  const [savedPapers, setSavedPapers] = useState([]);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("saved");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [uploadedPaperContent, setUploadedPaperContent] = useState(null);
  const [processingPdf, setProcessingPdf] = useState(false);

  // Table parsing functions
  const parseTableData = (content) => {
    if (!content) return null;

    if (content.includes('|') && content.includes('---')) {
      return parseMarkdownTable(content);
    }
    
    if (content.includes(',') && content.split('\n').length > 2) {
      return parseCSVTable(content);
    }

    return null;
  };

  const parseMarkdownTable = (content) => {
    const lines = content.split('\n').filter(line => line.trim());
    const tableLines = [];
    let inTable = false;

    for (let line of lines) {
      if (line.includes('|')) {
        tableLines.push(line);
        inTable = true;
      } else if (inTable && line.trim() === '') {
        break;
      } else if (!line.includes('|') && inTable) {
        break;
      }
    }

    if (tableLines.length < 2) return null;

    const headers = tableLines[0].split('|').map(h => h.trim()).filter(h => h);
    const rows = tableLines.slice(2).map(row => 
      row.split('|').map(cell => cell.trim()).filter(cell => cell)
    );

    return { headers, rows, type: 'markdown' };
  };

  const parseCSVTable = (content) => {
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length < 2) return null;

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const rows = lines.slice(1).map(row => 
      row.split(',').map(cell => cell.trim().replace(/"/g, ''))
    );

    return { headers, rows, type: 'csv' };
  };

  const renderTable = (tableData) => {
    if (!tableData) return null;

    return (
      <div className="overflow-x-auto my-6">
        <div className="bg-slate-700/50 rounded-lg p-1">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-blue-600/80 to-purple-600/80">
                {tableData.headers.map((header, index) => (
                  <th key={index} className="px-4 py-3 text-left font-semibold text-white border-r border-slate-500/30 last:border-r-0">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableData.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className={`${rowIndex % 2 === 0 ? 'bg-slate-600/30' : 'bg-slate-600/50'} hover:bg-slate-500/50 transition-colors`}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-4 py-3 border-r border-slate-500/20 last:border-r-0 text-slate-200">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // Fetch saved research papers
  useEffect(() => {
    const fetchSavedPapers = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/papers");
        const data = await response.json();
        if (data.success) {
          setSavedPapers(data.papers);
        } else {
          console.error("Failed to fetch papers:", data.error);
        }
      } catch (err) {
        console.error("Server error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSavedPapers();
  }, []);

  // Fetch specific paper details
  const handleViewPaper = async (paperId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/papers/${paperId}`);
      const data = await response.json();
      if (data.success) {
        setSelectedPaper(data.paper);
        setAnalysis(data.paper.analysis || null);
        setShowAnalysis(false);
        setUploadedPaperContent(null); // Clear uploaded paper content
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error("Server error:", err);
      alert("Failed to fetch paper details!");
    }
  };

  // Analyze paper content (for saved papers)
  const handleAnalyzePaper = async () => {
    if (!selectedPaper) return;

    setAnalyzing(true);
    try {
      const response = await fetch("http://localhost:5000/api/analyze-paper", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: selectedPaper.content,
          paperId: selectedPaper._id
        }),
      });

      const data = await response.json();
      if (data.success) {
        setAnalysis(data.analysis);
        setShowAnalysis(true);
      } else {
        alert(`Analysis failed: ${data.error}`);
      }
    } catch (err) {
      console.error("Analysis error:", err);
      alert("Failed to analyze paper!");
    } finally {
      setAnalyzing(false);
    }
  };

  // Analyze uploaded PDF content
  const handleAnalyzeUploadedPdf = async () => {
    if (!uploadedPaperContent) return;

    setAnalyzing(true);
    try {
      const response = await fetch("http://localhost:5000/api/analyze-uploaded-paper", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: uploadedPaperContent.content,
          title: uploadedPaperContent.title
        }),
      });

      const data = await response.json();
      if (data.success) {
        setAnalysis(data.analysis);
        setShowAnalysis(true);
      } else {
        alert(`Analysis failed: ${data.error}`);
      }
    } catch (err) {
      console.error("Analysis error:", err);
      alert("Failed to analyze uploaded paper!");
    } finally {
      setAnalyzing(false);
    }
  };

  // Delete paper
  const handleDeletePaper = async (paperId) => {
    if (!confirm("Are you sure you want to delete this research paper?")) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/papers/${paperId}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (data.success) {
        setSavedPapers(savedPapers.filter(paper => paper._id !== paperId));
        alert("Paper deleted successfully!");
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error("Server error:", err);
      alert("Failed to delete paper!");
    }
  };

  // Search papers
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      const response = await fetch("http://localhost:5000/api/papers");
      const data = await response.json();
      if (data.success) {
        setSavedPapers(data.papers);
      }
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/papers/search/${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      if (data.success) {
        setSavedPapers(data.papers);
      } else {
        alert(`Search failed: ${data.error}`);
      }
    } catch (err) {
      console.error("Search error:", err);
      alert("Search failed!");
    }
  };

  // Handle file upload and processing
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file || file.type !== "application/pdf") {
      alert("Please upload a valid PDF file.");
      return;
    }

    setUploadedFile(file);
    setProcessingPdf(true);
    setAnalysis(null);
    setShowAnalysis(false);

    try {
      const formData = new FormData();
      formData.append('pdf', file);

      const response = await fetch("http://localhost:5000/api/extract-pdf-content", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (data.success) {
        setUploadedPaperContent({
          title: data.title || file.name.replace('.pdf', ''),
          content: data.content,
          pages: data.pages,
          extractedAt: new Date().toISOString()
        });
        setSelectedPaper(null); // Clear selected saved paper
        alert("PDF processed successfully! You can now analyze it.");
      } else {
        alert(`PDF processing failed: ${data.error}`);
      }
    } catch (err) {
      console.error("PDF processing error:", err);
      alert("Failed to process PDF!");
    } finally {
      setProcessingPdf(false);
    }
  };

  // Get AI probability color
  const getAiProbabilityColor = (probability) => {
    if (probability >= 90) return 'text-red-400 bg-red-500/20 border-red-500/50';
    if (probability >= 70) return 'text-orange-400 bg-orange-500/20 border-orange-500/50';
    if (probability >= 50) return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/50';
    return 'text-green-400 bg-green-500/20 border-green-500/50';
  };

  // Get quality color
  const getQualityColor = (quality) => {
    switch (quality?.toLowerCase()) {
      case 'excellent': return 'text-green-400 bg-green-500/20';
      case 'good': return 'text-blue-400 bg-blue-500/20';
      case 'fair': return 'text-yellow-400 bg-yellow-500/20';
      case 'poor': return 'text-red-400 bg-red-500/20';
      default: return 'text-slate-400 bg-slate-500/20';
    }
  };

  // Clear uploaded paper data
  const handleClearUploadedPaper = () => {
    setUploadedFile(null);
    setUploadedPaperContent(null);
    setAnalysis(null);
    setShowAnalysis(false);
    // Reset file input
    const fileInput = document.getElementById('pdf-upload');
    if (fileInput) fileInput.value = '';
  };

  // Render AI Analysis Panel
  const renderAnalysisPanel = () => {
    if (!analysis) return null;

    return (
      <div className="bg-slate-800/60 backdrop-blur-sm rounded-xl p-6 border border-slate-600/40 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
          <h3 className="text-2xl font-bold text-transparent bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text">
            🤖 Fake Detection Analysis
          </h3>
        </div>

        {/* Overall Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gradient-to-br from-slate-700/50 to-slate-800/50 rounded-lg p-4 border border-slate-600/30">
            <div className="text-sm text-slate-400 mb-1">Overall AI Probability</div>
            <div className={`text-2xl font-bold px-3 py-1 rounded-full border inline-block ${getAiProbabilityColor(analysis.overallAnalysis?.aiProbability)}`}>
              {analysis.overallAnalysis?.aiProbability}%
            </div>
          </div>
          <div className="bg-gradient-to-br from-slate-700/50 to-slate-800/50 rounded-lg p-4 border border-slate-600/30">
            <div className="text-sm text-slate-400 mb-1">Quality Rating</div>
            <div className={`text-lg font-semibold px-3 py-1 rounded-full ${getQualityColor(analysis.overallAnalysis?.overallQuality)}`}>
              {analysis.overallAnalysis?.overallQuality}
            </div>
          </div>
          <div className="bg-gradient-to-br from-slate-700/50 to-slate-800/50 rounded-lg p-4 border border-slate-600/30">
            <div className="text-sm text-slate-400 mb-1">Credibility Score</div>
            <div className="text-2xl font-bold text-blue-400">
              {analysis.overallAnalysis?.credibilityScore}/10
            </div>
          </div>
        </div>

        {/* Section Analysis */}
        <div className="mb-8">
          <h4 className="text-xl font-semibold text-slate-200 mb-4">📊 Section-by-Section Analysis</h4>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {Object.entries(analysis.sectionAnalysis || {}).map(([section, data]) => (
              <div key={section} className="bg-slate-700/30 rounded-lg p-4 border border-slate-600/20 hover:bg-slate-600/30 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <h5 className="font-semibold text-slate-200 capitalize">{section.replace(/([A-Z])/g, ' $1')}</h5>
                  <div className={`px-2 py-1 rounded-full text-xs font-bold border ${getAiProbabilityColor(data.aiProbability)}`}>
                    {data.aiProbability}% AI
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Quality:</span>
                    <span className={`px-2 py-1 rounded ${getQualityColor(data.quality)}`}>
                      {data.quality}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Word Count:</span>
                    <span className="text-slate-300">{data.wordCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Authenticity:</span>
                    <span className={`px-2 py-1 rounded ${data.authenticity === 'High' || data.authenticity === 'Very High' ? 'text-green-400 bg-green-500/20' : data.authenticity === 'Medium' ? 'text-yellow-400 bg-yellow-500/20' : 'text-red-400 bg-red-500/20'}`}>
                      {data.authenticity}
                    </span>
                  </div>
                </div>

                {/* Issues and Strengths */}
                {data.issues && data.issues.length > 0 && (
                  <div className="mt-3">
                    <div className="text-xs text-red-300 mb-1">⚠️ Issues:</div>
                    <div className="text-xs text-red-200 bg-red-500/10 rounded p-2">
                      {data.issues.join(', ')}
                    </div>
                  </div>
                )}
                {data.strengths && data.strengths.length > 0 && (
                  <div className="mt-2">
                    <div className="text-xs text-green-300 mb-1">✓ Strengths:</div>
                    <div className="text-xs text-green-200 bg-green-500/10 rounded p-2">
                      {data.strengths.join(', ')}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Detection Indicators */}
        <div className="mb-8">
          <h4 className="text-xl font-semibold text-slate-200 mb-4">🔍 Detection Indicators</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {Object.entries(analysis.detectionIndicators || {}).map(([indicator, level]) => (
              <div key={indicator} className="bg-slate-700/30 rounded-lg p-3 text-center border border-slate-600/20">
                <div className="text-xs text-slate-400 mb-1 capitalize">{indicator.replace(/([A-Z])/g, ' $1')}</div>
                <div className={`text-sm font-semibold px-2 py-1 rounded ${
                  level === 'High' ? 'text-red-400 bg-red-500/20' :
                  level === 'Medium' ? 'text-yellow-400 bg-yellow-500/20' :
                  'text-green-400 bg-green-500/20'
                }`}>
                  {level}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        {analysis.recommendations && analysis.recommendations.length > 0 && (
          <div className="mb-6">
            <h4 className="text-xl font-semibold text-slate-200 mb-4">💡 Recommendations</h4>
            <div className="space-y-2">
              {analysis.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start gap-3 bg-blue-500/10 rounded-lg p-3 border-l-4 border-blue-400">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                    {index + 1}
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed">{recommendation}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Summary */}
        {analysis.overallAnalysis?.summary && (
          <div className="bg-gradient-to-br from-slate-700/40 to-slate-800/40 rounded-lg p-4 border border-slate-600/20">
            <h4 className="text-lg font-semibold text-slate-200 mb-2">📋 Analysis Summary</h4>
            <p className="text-slate-300 leading-relaxed">{analysis.overallAnalysis.summary}</p>
            <div className="mt-3 text-xs text-slate-400">
              Analysis performed on: {new Date(analysis.analysisTimestamp).toLocaleString()}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render section content
  const renderSection = (title, content) => {
    if (title === 'title') return null;
    
    // Special handling for dataset section
    if (title === 'dataset') {
      const tableData = parseTableData(content);
      const textContent = content.split('\n').filter(para => 
        para.trim() && !para.includes('|') && !para.includes('---')
      );

      return (
        <div key={title} className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-xl p-8 mb-8 border border-slate-500/30 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-8 bg-gradient-to-b from-blue-400 to-purple-500 rounded-full"></div>
            <h2 className="text-2xl font-bold text-transparent bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text uppercase tracking-wider">
              {title.replace(/([A-Z])/g, ' $1').trim()}
            </h2>
          </div>
          <div className="prose prose-slate prose-invert max-w-none">
            {textContent.map((paragraph, index) => (
              paragraph.trim() && (
                <p key={index} className="text-slate-200 leading-relaxed mb-6 text-justify indent-8 text-base font-light tracking-wide">
                  {paragraph.trim()}
                </p>
              )
            ))}
            {tableData && (
              <div className="my-8">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                  <h3 className="text-lg font-semibold text-blue-300">Dataset Table</h3>
                </div>
                {renderTable(tableData)}
              </div>
            )}
          </div>
        </div>
      );
    }

    // Special handling for references section
    if (title === 'references') {
      const referenceLines = content.split('\n').filter(line => line.trim());
      
      return (
        <div key={title} className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-xl p-8 mb-8 border border-slate-500/30 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-8 bg-gradient-to-b from-orange-400 to-red-500 rounded-full"></div>
            <h2 className="text-2xl font-bold text-transparent bg-gradient-to-r from-orange-300 to-red-300 bg-clip-text uppercase tracking-wider">
              📚 {title.replace(/([A-Z])/g, ' $1').trim()}
            </h2>
          </div>
          <div className="prose prose-slate prose-invert max-w-none">
            <div className="space-y-4">
              {referenceLines.map((reference, index) => {
                const trimmedRef = reference.trim();
                if (!trimmedRef) return null;
                
                const isNumbered = /^\d+\.|\[\d+\]/.test(trimmedRef);
                
                return (
                  <div key={index} className="flex gap-4 p-4 bg-slate-700/30 rounded-lg border-l-4 border-orange-400/50 hover:bg-slate-600/40 transition-colors">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {isNumbered ? trimmedRef.match(/\d+/)?.[0] || (index + 1) : (index + 1)}
                      </div>
                    </div>
                    <p className="text-slate-200 leading-relaxed text-sm font-light tracking-wide flex-1">
                      {trimmedRef.replace(/^\d+\.\s*|\[\d+\]\s*/, '')}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }
    
    return (
      <div key={title} className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-xl p-8 mb-8 border border-slate-500/30 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-8 bg-gradient-to-b from-blue-400 to-purple-500 rounded-full"></div>
          <h2 className="text-2xl font-bold text-transparent bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text uppercase tracking-wider">
            {title.replace(/([A-Z])/g, ' $1').trim()}
          </h2>
        </div>
        <div className="prose prose-slate prose-invert max-w-none">
          {content.split('\n').map((paragraph, index) => (
            paragraph.trim() && (
              <p key={index} className="text-slate-200 leading-relaxed mb-6 text-justify indent-8 text-base font-light tracking-wide">
                {paragraph.trim()}
              </p>
            )
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 text-slate-100">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-lg">Loading research papers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 text-slate-100">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <h1 className="text-4xl font-bold text-center bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
            📋 Research Paper Manager
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        {/* Back button when viewing a paper */}
        {(selectedPaper || uploadedPaperContent) && (
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => {
                setSelectedPaper(null);
                setUploadedPaperContent(null);
                setAnalysis(null);
                setShowAnalysis(false);
              }}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl transition-all flex items-center gap-2"
            >
              ← Back to Papers List
            </button>
            
            {/* Analysis Toggle Button */}
            <button
              onClick={() => setShowAnalysis(!showAnalysis)}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
                showAnalysis ? 'bg-red-600 hover:bg-red-500' : 'bg-orange-600 hover:bg-orange-500'
              }`}
            >
              {showAnalysis ? '📊 Hide Analysis' : '🤖 Show AI Analysis'}
            </button>
            
            {/* Analyze Button */}
            {!analysis && (
              <button
                onClick={selectedPaper ? handleAnalyzePaper : handleAnalyzeUploadedPdf}
                disabled={analyzing}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-600 rounded-xl transition-all flex items-center gap-2"
              >
                {analyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Analyzing...
                  </>
                ) : (
                  '🔍 Analyze Paper'
                )}
              </button>
            )}
          </div>
        )}

        {/* Paper Detail View (Saved Paper or Uploaded PDF) */}
        {(selectedPaper || uploadedPaperContent) ? (
          <div className="space-y-8">
            {/* Analysis Panel */}
            {showAnalysis && analysis && renderAnalysisPanel()}
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Paper Info Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700 sticky top-8">
                  <h3 className="text-lg font-semibold mb-4 text-green-300">Paper Info</h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-slate-700/50 rounded-lg">
                      <p className="text-sm text-slate-300">
                        <span className="font-semibold">Type:</span> {selectedPaper ? 'Saved Paper' : 'Uploaded PDF'}
                      </p>
                      <p className="text-sm text-slate-300 mt-1">
                        <span className="font-semibold">Pages:</span> {selectedPaper ? selectedPaper.pages : uploadedPaperContent?.pages || 'N/A'}
                      </p>
                      {selectedPaper ? (
                        <>
                          <p className="text-sm text-slate-300 mt-1">
                            <span className="font-semibold">Generated:</span> {new Date(selectedPaper.generatedAt).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-slate-300 mt-1">
                            <span className="font-semibold">Saved:</span> {new Date(selectedPaper.createdAt).toLocaleDateString()}
                          </p>
                        </>
                      ) : (
                        <p className="text-sm text-slate-300 mt-1">
                          <span className="font-semibold">Uploaded:</span> {new Date(uploadedPaperContent.extractedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    
                    {/* Analysis Status */}
                    {analysis && (
                      <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                        <div className="text-sm text-red-300 font-semibold mb-2">🤖 AI Detection</div>
                        <div className="text-xs text-red-200">
                          Overall: <span className="font-bold">{analysis.overallAnalysis?.aiProbability}%</span>
                        </div>
                        <div className="text-xs text-red-200">
                          Quality: <span className="font-bold">{analysis.overallAnalysis?.overallQuality}</span>
                        </div>
                        <div className="text-xs text-red-200">
                          Credibility: <span className="font-bold">{analysis.overallAnalysis?.credibilityScore}/10</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Paper Content */}
              <div className="lg:col-span-3">
                <div className="bg-gradient-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm rounded-xl border border-slate-600 overflow-hidden">
                  {/* Paper Header */}
                  <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-sm p-10 text-center border-b border-slate-500/30">
                    <div className="max-w-4xl mx-auto">
                      <div className="inline-block p-1 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl mb-6">
                        <div className="bg-slate-900 rounded-xl px-8 py-4">
                          <h1 className="text-4xl font-bold text-transparent bg-gradient-to-r from-green-300 via-blue-300 to-purple-300 bg-clip-text leading-tight">
                            {selectedPaper ? selectedPaper.title : uploadedPaperContent.title}
                          </h1>
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-2 bg-slate-700/50 backdrop-blur-sm px-6 py-3 rounded-full border border-slate-500/30">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <p className="text-green-300 font-medium">
                          Pages: {selectedPaper ? selectedPaper.pages : (uploadedPaperContent?.pages || 'N/A')}
                        </p>
                      </div>
                      <div className="flex justify-center mt-6">
                        <div className="w-64 h-1 bg-gradient-to-r from-transparent via-green-400 to-transparent rounded-full"></div>
                      </div>
                    </div>
                  </div>

                  {/* Paper Sections */}
                  <div className="p-10 space-y-8 bg-gradient-to-br from-slate-800/30 to-slate-900/50">
                    {Object.entries(selectedPaper ? selectedPaper.content : uploadedPaperContent.content).map(([section, content]) =>
                      renderSection(section, content)
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Papers List View */
          <>
            {/* Tab Navigation */}
            <div className="flex gap-4 mb-8 justify-center">
              <button
                onClick={() => setActiveTab("saved")}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === "saved"
                    ? "bg-green-600 text-white shadow-lg scale-105"
                    : "bg-slate-700 hover:bg-slate-600 hover:scale-105"
                }`}
              >
                📚 Saved Papers
              </button>
              <button
                onClick={() => setActiveTab("upload")}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === "upload"
                    ? "bg-blue-600 text-white shadow-lg scale-105"
                    : "bg-slate-700 hover:bg-slate-600 hover:scale-105"
                }`}
              >
                📤 Upload PDF
              </button>
            </div>

            {/* Saved Papers Tab */}
            {activeTab === "saved" && (
              <>
                {/* Search Bar */}
                <div className="max-w-md mx-auto mb-8">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Search papers by title..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    <button
                      onClick={handleSearch}
                      className="px-6 py-3 bg-green-600 hover:bg-green-500 rounded-xl font-medium transition-all"
                    >
                      🔍
                    </button>
                  </div>
                </div>

                {/* Papers Grid */}
                {savedPapers.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📄</div>
                    <p className="text-slate-400 text-lg">No research papers found.</p>
                    <p className="text-slate-500 text-sm">Generate some papers first!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedPapers.map((paper) => (
                      <div
                        key={paper._id}
                        className="bg-slate-800/60 backdrop-blur-sm rounded-2xl p-6 border border-slate-600/40 hover:border-slate-500/60 transition-all hover:scale-105 shadow-lg"
                      >
                        <div className="flex items-start gap-3 mb-4">
                          <div className="w-2 h-16 bg-gradient-to-b from-green-400 to-blue-400 rounded-full"></div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-slate-100 line-clamp-2 mb-2">
                              {paper.title}
                            </h3>
                            <div className="space-y-1">
                              <p className="text-sm text-slate-400">
                                📄 Pages: {paper.pages || "Unknown"}
                              </p>
                              <p className="text-sm text-slate-400">
                                📅 Generated: {new Date(paper.generatedAt).toLocaleDateString()}
                              </p>
                              <p className="text-sm text-slate-400">
                                💾 Saved: {new Date(paper.createdAt).toLocaleDateString()}
                              </p>
                              {paper.analysis && (
                                <p className="text-xs text-red-300 bg-red-500/20 px-2 py-1 rounded">
                                  🤖 AI: {paper.analysis.overallAnalysis?.aiProbability}%
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleViewPaper(paper._id)}
                            className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-500 rounded-xl text-white text-sm font-medium transition-all"
                          >
                            👀 View Paper
                          </button>
                          <button
                            onClick={() => handleDeletePaper(paper._id)}
                            className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-xl text-white text-sm font-medium transition-all"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Upload PDF Tab */}
            {activeTab === "upload" && (
              <div className="max-w-2xl mx-auto">
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-8 border border-slate-700">
                  <div className="text-center mb-8">
                    <div className="text-6xl mb-6">📤</div>
                    <h2 className="text-2xl font-bold mb-4">Upload Research Paper</h2>
                    <p className="text-slate-400">
                      Upload a PDF research paper to analyze and detect potential AI-generated content.
                    </p>
                  </div>
                  
                  {!uploadedPaperContent ? (
                    <div className="border-2 border-dashed border-slate-600 rounded-xl p-8 hover:border-slate-500 transition-colors">
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="pdf-upload"
                        disabled={processingPdf}
                      />
                      <label
                        htmlFor="pdf-upload"
                        className={`cursor-pointer block ${processingPdf ? 'pointer-events-none opacity-50' : ''}`}
                      >
                        <div className="text-4xl mb-4">📄</div>
                        <p className="text-slate-300 mb-2">
                          {processingPdf ? 'Processing PDF...' : 'Click to select PDF file'}
                        </p>
                        <p className="text-slate-500 text-sm">Supports PDF files only</p>
                        {processingPdf && (
                          <div className="mt-4">
                            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                          </div>
                        )}
                      </label>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Uploaded Paper Info */}
                      <div className="bg-green-600/20 border border-green-500/30 rounded-xl p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white text-xl flex-shrink-0">
                            📄
                          </div>
                          <div className="flex-1">
                            <h3 className="text-green-300 font-semibold text-lg mb-2">PDF Processed Successfully!</h3>
                            <div className="space-y-2">
                              <p className="text-slate-300">
                                <span className="font-semibold">Title:</span> {uploadedPaperContent.title}
                              </p>
                              <p className="text-slate-300">
                                <span className="font-semibold">Pages:</span> {uploadedPaperContent.pages || 'N/A'}
                              </p>
                              <p className="text-slate-300">
                                <span className="font-semibold">Processed:</span> {new Date(uploadedPaperContent.extractedAt).toLocaleString()}
                              </p>
                            </div>
                            
                            {/* Analysis Status */}
                            {analysis && (
                              <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                                <div className="text-sm text-red-300 font-semibold mb-2">🤖 AI Detection Results</div>
                                <div className="grid grid-cols-3 gap-4 text-xs">
                                  <div className="text-center">
                                    <div className="text-red-200">AI Probability</div>
                                    <div className="font-bold text-red-100">{analysis.overallAnalysis?.aiProbability}%</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-red-200">Quality</div>
                                    <div className="font-bold text-red-100">{analysis.overallAnalysis?.overallQuality}</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-red-200">Credibility</div>
                                    <div className="font-bold text-red-100">{analysis.overallAnalysis?.credibilityScore}/10</div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-4">
                        <button
                          onClick={() => {
                            setSelectedPaper(null);
                            setUploadedPaperContent(uploadedPaperContent);
                          }}
                          className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-medium transition-all flex items-center justify-center gap-2"
                        >
                          👀 View Full Paper
                        </button>
                        
                        {!analysis && (
                          <button
                            onClick={handleAnalyzeUploadedPdf}
                            disabled={analyzing}
                            className="flex-1 px-6 py-3 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-600 rounded-xl text-white font-medium transition-all flex items-center justify-center gap-2"
                          >
                            {analyzing ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Analyzing...
                              </>
                            ) : (
                              <>
                                🔍 Analyze Paper
                              </>
                            )}
                          </button>
                        )}
                        
                        <button
                          onClick={handleClearUploadedPaper}
                          className="px-6 py-3 bg-red-600 hover:bg-red-500 rounded-xl text-white font-medium transition-all"
                        >
                          🗑️ Clear
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PaperDetector;