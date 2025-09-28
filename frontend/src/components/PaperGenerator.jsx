import React, { useState } from "react";

const PaperGenerator = () => {
  const [mode, setMode] = useState(""); // "domain" or "custom"
  const [domain, setDomain] = useState("");
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [pages, setPages] = useState(""); // page selection
  const [generatedPaper, setGeneratedPaper] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const domains = [
    "Artificial Intelligence",
    "Medicine",
    "Physics",
    "Environment",
    "Cybersecurity",
  ];

  const pageOptions = ["2", "5", "7"];

  // Function to parse and render tabular data
  const parseTableData = (content) => {
    if (!content) return null;

    // Check if content contains markdown table
    if (content.includes('|') && content.includes('---')) {
      return parseMarkdownTable(content);
    }
    
    // Check if content contains CSV format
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

  const handleGenerate = async () => {
    let finalTopic = "";
    let finalDescription = description.trim();

    if (mode === "custom") {
      if (!topic.trim()) {
        alert("⚠️ Please enter a title first!");
        return;
      }
      finalTopic = topic;
    } else if (mode === "domain") {
      if (!domain) {
        alert("⚠️ Please select a domain first!");
        return;
      }
      finalTopic = `Research Trends in ${domain}`;
    } else {
      alert("⚠️ Please select an option first!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/generate-paper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          domain,
          title: finalTopic,
          description: finalDescription,
          pages: pages,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setGeneratedPaper(data);
      } else {
        alert(`❌ Error: ${data.error || "Failed to generate paper"}`);
      }
    } catch (err) {
      console.error(err);
      alert("❌ Server error while generating paper!");
    }

    setLoading(false);
  };

  const handleSavePaper = async () => {
    if (!generatedPaper) return;

    setSaving(true);
    try {
      const response = await fetch("http://localhost:5000/save-paper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: generatedPaper.title,
          content: generatedPaper,
          pages: pages || "Unknown",
          generatedAt: new Date().toISOString(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ Research paper saved successfully!");
      } else {
        alert(`❌ Error: ${data.error || "Failed to save paper"}`);
      }
    } catch (err) {
      console.error(err);
      alert("❌ Server error while saving paper!");
    }
    setSaving(false);
  };

  const handleDownloadPDF = () => {
    if (!generatedPaper) return;

    const printWindow = window.open('', '_blank');
    const paperContent = generatePDFContent();
    
    printWindow.document.write(paperContent);
    printWindow.document.close();
    
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 100);
    };
  };

  const generatePDFContent = () => {
    if (!generatedPaper) return "";

    const sections = Object.entries(generatedPaper).map(([section, content]) => {
      if (section === 'title') {
        return `
          <div class="title-section">
            <h1>${content}</h1>
            ${pages ? `<p class="page-info">Target Length: ${pages} pages</p>` : ''}
            <div class="title-divider"></div>
          </div>
        `;
      }
      
      // Handle dataset section with tables
      if (section === 'dataset') {
        const tableData = parseTableData(content);
        let tableHTML = '';
        
        if (tableData) {
          tableHTML = `
            <table class="dataset-table">
              <thead>
                <tr>
                  ${tableData.headers.map(header => `<th>${header}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${tableData.rows.map(row => `
                  <tr>
                    ${row.map(cell => `<td>${cell}</td>`).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `;
        }
        
        const textContent = content.split('\n').filter(para => 
          para.trim() && !para.includes('|') && !para.includes('---')
        ).map(para => `<p class="paragraph">${para.trim()}</p>`).join('');
        
        return `
          <div class="section">
            <h2>${section.replace(/([A-Z])/g, ' $1').trim().toUpperCase()}</h2>
            <div class="content">
              ${textContent}
              ${tableHTML}
            </div>
          </div>
        `;
      }
      
      // Handle references section with special formatting
      if (section === 'references') {
        const referenceLines = content.split('\n').filter(line => line.trim());
        const referencesHTML = referenceLines.map((ref, index) => {
          const trimmedRef = ref.trim();
          if (!trimmedRef) return '';
          
          // Remove existing numbering if present and add consistent numbering
          const cleanRef = trimmedRef.replace(/^\d+\.\s*|\[\d+\]\s*/, '');
          return `<p class="reference-item"><span class="ref-number">[${index + 1}]</span> ${cleanRef}</p>`;
        }).join('');
        
        return `
          <div class="section">
            <h2>REFERENCES</h2>
            <div class="content references-section">
              ${referencesHTML}
            </div>
          </div>
        `;
      }
      
      return `
        <div class="section">
          <h2>${section.replace(/([A-Z])/g, ' $1').trim().toUpperCase()}</h2>
          <div class="content">${content.split('\n').map(para => para.trim() ? `<p class="paragraph">${para.trim()}</p>` : '').join('')}</div>
        </div>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${generatedPaper.title || 'Research Paper'}</title>
        <style>
          @page {
            size: A4;
            margin: 1in;
          }
          body {
            font-family: 'Times New Roman', serif;
            font-size: 12pt;
            line-height: 1.8;
            color: #222;
            background: white;
            margin: 0;
            padding: 20px;
            max-width: 8.5in;
          }
          .title-section {
            text-align: center;
            margin-bottom: 50px;
            padding: 30px 0;
          }
          .title-section h1 {
            font-size: 22pt;
            font-weight: bold;
            margin-bottom: 20px;
            color: #1a1a1a;
            line-height: 1.4;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          .page-info {
            font-size: 11pt;
            color: #666;
            font-style: italic;
            margin-bottom: 25px;
            background: #f8f9fa;
            padding: 8px 16px;
            border-radius: 4px;
            display: inline-block;
          }
          .title-divider {
            height: 3px;
            background: linear-gradient(to right, transparent, #2c3e50, transparent);
            margin: 25px auto;
            width: 250px;
            border-radius: 2px;
          }
          .section {
            margin-bottom: 35px;
            page-break-inside: avoid;
            background: #fefefe;
            padding: 25px;
            border-left: 4px solid #3498db;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .section h2 {
            font-size: 16pt;
            font-weight: bold;
            margin-bottom: 20px;
            color: #2c3e50;
            border-bottom: 2px solid #3498db;
            padding-bottom: 8px;
            letter-spacing: 1px;
            text-transform: uppercase;
          }
          .content {
            color: #333;
          }
          .paragraph {
            text-align: justify;
            margin-bottom: 15pt;
            text-indent: 0.5in;
            line-height: 1.8;
            color: #444;
          }
          .paragraph:first-child {
            text-indent: 0;
          }
          .dataset-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            font-size: 10pt;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .dataset-table th {
            background: #3498db;
            color: white;
            padding: 12px 8px;
            text-align: left;
            font-weight: bold;
            border: 1px solid #2980b9;
          }
          .dataset-table td {
            padding: 8px;
            border: 1px solid #ddd;
            background: #f9f9f9;
          }
          .dataset-table tr:nth-child(even) td {
            background: #f1f1f1;
          }
          .dataset-table tr:hover td {
            background: #e8f4fd;
          }
          .references-section {
            counter-reset: reference-counter;
          }
          .reference-item {
            margin-bottom: 12pt;
            text-align: left;
            text-indent: 0;
            padding-left: 30px;
            position: relative;
            line-height: 1.6;
            font-size: 11pt;
          }
          .ref-number {
            color: #3498db;
            font-weight: bold;
            position: absolute;
            left: 0;
            top: 0;
          }
        </style>
      </head>
      <body>
        ${sections}
      </body>
      </html>
    `;
  };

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
                
                // Check if it's a numbered reference (e.g., "1.", "[1]", etc.)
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 text-slate-100">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <h1 className="text-4xl font-bold text-center bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            📝 Research Paper Generator
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        {/* Controls Section */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 mb-8 border border-slate-700">
          {/* Mode Selection */}
          <div className="flex gap-4 mb-6 justify-center">
            <button
              onClick={() => {
                setMode("domain");
                setTopic("");
                setDescription("");
                setGeneratedPaper(null);
                setPages("");
              }}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                mode === "domain"
                  ? "bg-blue-600 text-white shadow-lg scale-105"
                  : "bg-slate-700 hover:bg-slate-600 hover:scale-105"
              }`}
            >
              📚 Generate by Domain
            </button>

            <button
              onClick={() => {
                setMode("custom");
                setDomain("");
                setGeneratedPaper(null);
                setPages("");
              }}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                mode === "custom"
                  ? "bg-blue-600 text-white shadow-lg scale-105"
                  : "bg-slate-700 hover:bg-slate-600 hover:scale-105"
              }`}
            >
              ✍️ Enter Custom Title
            </button>
          </div>

          {/* Domain Selection */}
          {mode === "domain" && (
            <div className="max-w-lg mx-auto space-y-4">
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">-- Select a Domain --</option>
                {domains.map((d, i) => (
                  <option key={i} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">-- Number of Pages (Optional) --</option>
                {pageOptions.map((p) => (
                  <option key={p} value={p}>{p} pages</option>
                ))}
              </select>
            </div>
          )}

          {/* Custom Title + Description */}
          {mode === "custom" && (
            <div className="max-w-lg mx-auto space-y-4">
              <input
                type="text"
                placeholder="Enter research paper title..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />

              <textarea
                placeholder="(Optional) Enter a short description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 h-28 rounded-xl bg-slate-700 border border-slate-600 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />

              <select
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">-- Number of Pages (Optional) --</option>
                {pageOptions.map((p) => (
                  <option key={p} value={p}>{p} pages</option>
                ))}
              </select>
            </div>
          )}

          {/* Generate Button */}
          {mode && (
            <div className="text-center mt-6">
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl shadow-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
              >
                {loading ? "⏳ Generating..." : "🚀 Generate Paper"}
              </button>
            </div>
          )}
        </div>

        {/* Generated Paper Display */}
        {generatedPaper && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Action Buttons */}
            <div className="lg:col-span-1">
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700 sticky top-8">
                <h3 className="text-lg font-semibold mb-4 text-blue-300">Actions</h3>
                <div className="space-y-3">
                  <button
                    onClick={handleDownloadPDF}
                    className="w-full px-4 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-medium transition-all transform hover:scale-105 flex items-center justify-center gap-2"
                  >
                    📄 Download PDF
                  </button>
                  <button
                    onClick={handleSavePaper}
                    disabled={saving}
                    className="w-full px-4 py-3 bg-green-600 hover:bg-green-500 rounded-xl font-medium transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {saving ? "💾 Saving..." : "💾 Save Paper"}
                  </button>
                </div>
                
                {pages && (
                  <div className="mt-6 p-4 bg-slate-700/50 rounded-lg">
                    <p className="text-sm text-slate-300">
                      <span className="font-semibold">Pages:</span> {pages}
                    </p>
                    <p className="text-sm text-slate-300 mt-1">
                      <span className="font-semibold">Generated:</span> {new Date().toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Paper Content */}
            <div className="lg:col-span-3">
              <div className="bg-gradient-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm rounded-xl border border-slate-600 overflow-hidden">
                {/* Paper Header */}
                <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-sm p-10 text-center border-b border-slate-500/30">
                  <div className="max-w-4xl mx-auto">
                    <div className="inline-block p-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl mb-6">
                      <div className="bg-slate-900 rounded-xl px-8 py-4">
                        <h1 className="text-4xl font-bold text-transparent bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text leading-tight">
                          {generatedPaper.title}
                        </h1>
                      </div>
                    </div>
                    {pages && (
                      <div className="inline-flex items-center gap-2 bg-slate-700/50 backdrop-blur-sm px-6 py-3 rounded-full border border-slate-500/30">
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                        <p className="text-blue-300 font-medium">Target Length: {pages} pages</p>
                      </div>
                    )}
                    <div className="flex justify-center mt-6">
                      <div className="w-64 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent rounded-full"></div>
                    </div>
                  </div>
                </div>

                {/* Paper Sections */}
                <div className="p-10 space-y-8 bg-gradient-to-br from-slate-800/30 to-slate-900/50">
                  {Object.entries(generatedPaper).map(([section, content]) =>
                    renderSection(section, content)
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaperGenerator;