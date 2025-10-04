const mammoth = require('mammoth');
const cheerio = require('cheerio');
const fs = require('fs').promises;
const path = require('path');

class WordToXmlConverter {
  constructor() {
    this.metadata = {
      wordCount: 0,
      paragraphCount: 0,
      headingCount: 0,
      listCount: 0,
      tableCount: 0,
      imageCount: 0
    };
  }

  async convertToXml(buffer) {
    try {
      // Convert Word document to HTML using Mammoth
      const result = await mammoth.convertToHtml({ buffer });
      const html = result.value;
      const messages = result.messages;

      // Parse HTML with Cheerio for better manipulation
      const $ = cheerio.load(html);

      // Create XML structure
      const xmlDoc = this.createXmlDocument($);

      // Generate metadata
      this.generateMetadata($);

      return {
        xml: xmlDoc,
        metadata: this.metadata,
        warnings: messages.filter(m => m.type === 'warning'),
        errors: messages.filter(m => m.type === 'error')
      };
    } catch (error) {
      throw new Error(`Conversion failed: ${error.message}`);
    }
  }

  createXmlDocument($) {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<!DOCTYPE article PUBLIC "-//OASIS//DTD DocBook XML V4.1.2//EN" "http://www.oasis-open.org/docbook/xml/4.1.2/docbookx.dtd">\n';
    xml += '<article lang="en">\n';
    
    // Extract title from first heading or use default
    const firstHeading = $('h1, h2, h3, h4, h5, h6').first();
    const docTitle = firstHeading.length > 0 ? firstHeading.text().trim() : 'Untitled Document';
    
    // Add document metadata as first paragraph if there's a clear title
    if (firstHeading.length > 0) {
      xml += `  <title>${this.escapeXml(docTitle)}</title>\n`;
    }

    // Process each element in the body
    $('body').children().each((index, element) => {
      const $el = $(element);
      const tagName = element.tagName.toLowerCase();

      switch (tagName) {
        case 'h1':
        case 'h2':
        case 'h3':
        case 'h4':
        case 'h5':
        case 'h6':
          // Skip first heading if it was used as document title
          if (index === 0 && firstHeading.length > 0 && $el.is(firstHeading)) {
            break;
          }
          xml += this.createHeading($el, tagName);
          break;
        case 'p':
          xml += this.createParagraph($el, $);
          break;
        case 'ul':
        case 'ol':
          xml += this.createList($el, tagName, $);
          break;
        case 'table':
          xml += this.createTable($el, $);
          break;
        case 'img':
          xml += this.createImage($el);
          break;
        case 'blockquote':
          xml += this.createBlockquote($el, $);
          break;
        case 'div':
          xml += this.createDiv($el, $);
          break;
        default:
          // Handle unknown elements as paragraphs if they contain text
          if ($el.text().trim()) {
            xml += this.createParagraph($el, $);
          }
          break;
      }
    });

    xml += '</article>\n';
    return xml;
  }

  createHeading($el, tagName) {
    const level = parseInt(tagName.substring(1)); // Extract number from h1, h2, etc.
    const text = this.processInlineElements($el, $);
    
    this.metadata.headingCount++;
    
    // Use section structure for better organization
    if (level === 1) {
      return `  <section>\n    <title>${text}</title>\n`;
    } else if (level === 2) {
      return `    <section>\n      <title>${text}</title>\n`;
    } else {
      return `  <para role="heading-${level}"><emphasis role="bold">${text}</emphasis></para>\n`;
    }
  }

  createParagraph($el, $) {
    const rawText = $el.text().trim();
    if (!rawText) return '';
    
    // Process inline elements and formatting
    let processedContent = this.processInlineElements($el, $);
    
    // Check for special paragraph types
    const classes = $el.attr('class') || '';
    const style = $el.attr('style') || '';
    
    // Detect if this might be a special element
    if (this.isFootnote($el)) {
      return this.createFootnote($el, $);
    }
    
    if (this.isNote($el)) {
      return this.createNote($el, $);
    }
    
    if (this.isHighlight($el)) {
      return this.createHighlight($el, $);
    }
    
    // Check for special formatting patterns
    let attributes = '';
    if (rawText.startsWith('[[') && rawText.includes(']]')) {
      // Special markup pattern like [[Insert figure here]]
      attributes = ' role="instruction"';
    } else if (rawText.match(/^(FIGURE|TABLE|PHOTO)\s+\d+/i)) {
      // Figure/table/photo captions
      attributes = ' role="caption"';
    } else if (rawText.match(/^(LO|LEARNING OBJECTIVE)\s+\d+/i)) {
      // Learning objectives
      attributes = ' role="learning-objective"';
    } else if (rawText.match(/^(REVIEW IT|TRY IT|CRITICAL THINKING)/i)) {
      // Special activity boxes
      attributes = ' role="activity"';
    }
    
    const styleAttr = this.extractStyles($el);
    this.metadata.paragraphCount++;
    this.metadata.wordCount += rawText.split(/\s+/).length;
    
    return `  <para${attributes}${styleAttr}>${processedContent}</para>\n`;
  }

  createList($el, type, $) {
    const listType = type === 'ol' ? 'ordered' : 'unordered';
    let xml = `  <${type === 'ol' ? 'orderedlist' : 'itemizedlist'}>\n`;
    
    $el.find('li').each((index, item) => {
      const $item = $(item);
      xml += `    <listitem>\n`;
      
      // Check if list item contains multiple paragraphs or other elements
      const children = $item.children();
      if (children.length > 1 || children.filter('p').length > 0) {
        // Process child elements
        children.each((idx, child) => {
          const $child = $(child);
          if (child.tagName.toLowerCase() === 'p') {
            xml += `      <para>${this.processInlineElements($child, $)}</para>\n`;
          } else {
            xml += `      <para>${this.escapeXml($child.text().trim())}</para>\n`;
          }
        });
      } else {
        // Simple text content
        const text = this.processInlineElements($item, $);
        if (text.trim()) {
          xml += `      <para>${text}</para>\n`;
        }
      }
      
      xml += `    </listitem>\n`;
    });
    
    xml += `  </${type === 'ol' ? 'orderedlist' : 'itemizedlist'}>\n`;
    this.metadata.listCount++;
    
    return xml;
  }

  createTable($el, $) {
    let xml = `  <informaltable frame="all">\n`;
    
    // Count columns from first row
    const firstRow = $el.find('tr').first();
    const colCount = firstRow.find('td, th').length;
    
    xml += `    <tgroup cols="${colCount}">`;
    
    // Check if table has header
    const hasHeader = $el.find('th').length > 0 || $el.find('thead').length > 0;
    
    if (hasHeader) {
      xml += `<thead>`;
      $el.find('tr').first().each((rowIndex, row) => {
        const $row = $(row);
        if ($row.find('th').length > 0) {
          xml += `<row>`;
          $row.find('th, td').each((cellIndex, cell) => {
            const $cell = $(cell);
            const text = this.processInlineElements($cell, $);
            xml += `<entry><para>${text}</para></entry>`;
          });
          xml += `</row>`;
        }
      });
      xml += `</thead>`;
    }
    
    xml += `<tbody>`;
    
    $el.find('tr').each((rowIndex, row) => {
      const $row = $(row);
      
      // Skip header row if we already processed it
      if (hasHeader && rowIndex === 0 && $row.find('th').length > 0) {
        return;
      }
      
      xml += `<row>`;
      
      $row.find('td, th').each((cellIndex, cell) => {
        const $cell = $(cell);
        const text = this.processInlineElements($cell, $);
        
        // Handle colspan and rowspan
        const colspan = $cell.attr('colspan');
        const rowspan = $cell.attr('rowspan');
        
        let attributes = '';
        if (colspan && parseInt(colspan) > 1) {
          const nameend = `c${cellIndex + parseInt(colspan)}`;
          attributes += ` namest="c${cellIndex + 1}" nameend="${nameend}"`;
        }
        if (rowspan && parseInt(rowspan) > 1) {
          attributes += ` morerows="${parseInt(rowspan) - 1}"`;
        }
        
        xml += `<entry${attributes}><para>${text}</para></entry>`;
      });
      
      xml += `</row>`;
    });
    
    xml += `</tbody></tgroup>\n`;
    xml += `  </informaltable>\n`;
    this.metadata.tableCount++;
    
    return xml;
  }

  createImage($el) {
    const src = $el.attr('src') || '';
    const alt = this.escapeXml($el.attr('alt') || '');
    const width = $el.attr('width') || '';
    const height = $el.attr('height') || '';
    
    this.metadata.imageCount++;
    
    let attributes = '';
    if (src.includes('embedded:')) {
      attributes += ` fileref="${this.escapeXml(src)}"`;
    } else {
      attributes += ` fileref="${this.escapeXml(src)}"`;
    }
    
    if (width) {
      // Convert pixel measurements to inches if needed
      const widthInch = width.includes('px') ? 
        (parseInt(width) / 96).toFixed(4) + 'inch' : 
        width.includes('inch') ? width : width + 'inch';
      attributes += ` width="${widthInch}"`;
    }
    
    if (height) {
      const heightInch = height.includes('px') ? 
        (parseInt(height) / 96).toFixed(4) + 'inch' : 
        height.includes('inch') ? height : height + 'inch';
      attributes += ` depth="${heightInch}"`;
    }
    
    return `  <para><inlinegraphic${attributes}/></para>\n`;
  }

  extractStyles($el) {
    const styles = [];
    
    // Check for bold
    if ($el.find('strong, b').length > 0 || $el.css('font-weight') === 'bold') {
      styles.push('bold="true"');
    }
    
    // Check for italic
    if ($el.find('em, i').length > 0 || $el.css('font-style') === 'italic') {
      styles.push('italic="true"');
    }
    
    // Check for underline
    if ($el.find('u').length > 0 || $el.css('text-decoration')?.includes('underline')) {
      styles.push('underline="true"');
    }
    
    return styles.length > 0 ? ` ${styles.join(' ')}` : '';
  }

  processInlineElements($el, $) {
    let html = $el.html() || '';
    let text = html;
    
    // Replace bold formatting
    text = text.replace(/<(strong|b)([^>]*)>(.*?)<\/(strong|b)>/gi, '<emphasis role="bold">$3</emphasis>');
    
    // Replace italic formatting
    text = text.replace(/<(em|i)([^>]*)>(.*?)<\/(em|i)>/gi, '<emphasis>$3</emphasis>');
    
    // Replace underline formatting
    text = text.replace(/<u([^>]*)>(.*?)<\/u>/gi, '<emphasis role="underline">$2</emphasis>');
    
    // Replace superscript
    text = text.replace(/<sup([^>]*)>(.*?)<\/sup>/gi, '<superscript>$2</superscript>');
    
    // Replace subscript
    text = text.replace(/<sub([^>]*)>(.*?)<\/sub>/gi, '<subscript>$2</subscript>');
    
    // Replace line breaks
    text = text.replace(/<br\s*\/?>/gi, '\n');
    
    // Clean up remaining HTML tags and get text content
    const $temp = $('<div>').html(text);
    const cleanText = $temp.text();
    
    return this.escapeXml(cleanText);
  }

  createBlockquote($el, $) {
    const content = this.processInlineElements($el, $);
    return `  <blockquote>\n    <para>${content}</para>\n  </blockquote>\n`;
  }

  createDiv($el, $) {
    const classes = $el.attr('class') || '';
    const content = this.processInlineElements($el, $);
    
    if (classes.includes('note') || classes.includes('sidebar')) {
      return this.createNote($el, $);
    }
    
    if (classes.includes('highlight') || classes.includes('box')) {
      return this.createHighlight($el, $);
    }
    
    // Default: treat as paragraph
    return `  <para>${content}</para>\n`;
  }

  createNote($el, $) {
    const content = this.processInlineElements($el, $);
    return `  <note>\n    <remark>${content}</remark>\n  </note>\n`;
  }

  createHighlight($el, $) {
    const content = this.processInlineElements($el, $);
    return `  <para role="highlight">${content}</para>\n`;
  }

  createFootnote($el, $) {
    const content = this.processInlineElements($el, $);
    return `  <footnote>\n    <para>${content}</para>\n  </footnote>\n`;
  }

  isFootnote($el) {
    const text = $el.text().trim();
    const classes = $el.attr('class') || '';
    return classes.includes('footnote') || 
           text.match(/^\d+\.\s/) || 
           text.match(/^\*\s/) ||
           $el.find('sup').length > 0;
  }

  isNote($el) {
    const text = $el.text().trim();
    const classes = $el.attr('class') || '';
    return classes.includes('note') || 
           classes.includes('remark') ||
           text.match(/^(Note:|NOTE:|Remark:|REMARK:)/i);
  }

  isHighlight($el) {
    const text = $el.text().trim();
    const classes = $el.attr('class') || '';
    return classes.includes('highlight') || 
           classes.includes('box') ||
           text.match(/^(Highlight|HIGHLIGHT|Box)/i);
  }

  generateMetadata($) {
    // Count words in all text content
    const allText = $('body').text();
    this.metadata.wordCount = allText.split(/\s+/).filter(word => word.length > 0).length;
  }

  escapeXml(text) {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async saveXmlFile(xml, fileName, downloadDir) {
    try {
      // Ensure download directory exists
      await fs.mkdir(downloadDir, { recursive: true });
      
      const filePath = path.join(downloadDir, fileName);
      await fs.writeFile(filePath, xml, 'utf8');
      
      return filePath;
    } catch (error) {
      throw new Error(`Failed to save XML file: ${error.message}`);
    }
  }
}

module.exports = WordToXmlConverter;