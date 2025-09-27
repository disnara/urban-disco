import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Switch } from '../components/ui/switch';
import { Badge } from '../components/ui/badge';
import { 
  Eye, 
  Edit, 
  Save, 
  FileText, 
  Share2, 
  Lock, 
  Globe, 
  Users, 
  Settings,
  Loader2,
  AlertCircle,
  CheckCircle,
  Copy,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';

const CreateTOS = () => {
  const navigate = useNavigate();
  const textareaRef = useRef(null);
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    isPublic: true,
    allowComments: false,
    requireAllConnections: false,
    description: '',
    passwordProtected: false,
    password: '',
  });
  
  // UI state
  const [activeTab, setActiveTab] = useState('edit');
  const [isLoading, setIsLoading] = useState(false);
  const [savedDraft, setSavedDraft] = useState(null);
  const [wordCount, setWordCount] = useState(0);
  const [previewHtml, setPreviewHtml] = useState('');

  // Auto-save functionality
  useEffect(() => {
    const timer = setInterval(() => {
      if (formData.title || formData.content) {
        saveDraft();
      }
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(timer);
  }, [formData]);

  // Word count update
  useEffect(() => {
    const words = formData.content.trim().split(/\s+/).filter(word => word.length > 0);
    setWordCount(words.length);
    
    // Convert markdown to HTML for preview
    setPreviewHtml(convertMarkdownToHtml(formData.content));
  }, [formData.content]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveDraft = () => {
    try {
      localStorage.setItem('tos_draft', JSON.stringify({
        ...formData,
        lastSaved: new Date().toISOString()
      }));
      setSavedDraft(new Date().toISOString());
      toast.success('Draft saved automatically');
    } catch (error) {
      console.error('Failed to save draft:', error);
    }
  };

  const loadDraft = () => {
    try {
      const draft = localStorage.getItem('tos_draft');
      if (draft) {
        const parsedDraft = JSON.parse(draft);
        setFormData(prev => ({
          ...prev,
          ...parsedDraft,
        }));
        setSavedDraft(parsedDraft.lastSaved);
        toast.info('Draft loaded successfully');
      }
    } catch (error) {
      console.error('Failed to load draft:', error);
    }
  };

  const clearDraft = () => {
    localStorage.removeItem('tos_draft');
    setSavedDraft(null);
    toast.info('Draft cleared');
  };

  const insertMarkdownText = (markdownText) => {
    if (!textareaRef.current) return;
    
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentContent = formData.content;
    
    const newContent = currentContent.substring(0, start) + markdownText + currentContent.substring(end);
    handleInputChange('content', newContent);
    
    // Set cursor position after inserted text
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + markdownText.length, start + markdownText.length);
    }, 0);
  };

  const convertMarkdownToHtml = (markdown) => {
    // Simple markdown to HTML converter for preview
    let html = markdown
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/\*\*(.*)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*)\*/g, '<em>$1</em>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/^- (.*$)/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/^\n/, '<p>')
      .replace(/\n$/, '</p>');
    
    if (!html.startsWith('<')) {
      html = '<p>' + html + '</p>';
    }
    
    return html;
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast.error('Please enter a title for your TOS');
      return;
    }
    
    if (!formData.content.trim()) {
      toast.error('Please enter content for your TOS');
      return;
    }

    setIsLoading(true);
    
    try {
      // Here you would normally save to your backend
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
      
      // For now, just show success and navigate
      toast.success('TOS document created successfully!');
      clearDraft();
      
      // Navigate to view page (we'll create a mock ID for now)
      const mockId = Date.now().toString();
      navigate(`/tos/${mockId}`);
      
    } catch (error) {
      console.error('Failed to save TOS:', error);
      toast.error('Failed to create TOS document');
    } finally {
      setIsLoading(false);
    }
  };

  const markdownTools = [
    { label: 'Heading 1', text: '# ', icon: 'H1' },
    { label: 'Heading 2', text: '## ', icon: 'H2' },
    { label: 'Bold', text: '**text**', icon: 'B' },
    { label: 'Italic', text: '*text*', icon: 'I' },
    { label: 'Link', text: '[text](url)', icon: '🔗' },
    { label: 'List', text: '- ', icon: '•' },
  ];

  const templateSections = [
    {
      title: 'Introduction',
      content: `# Terms of Service

Welcome to [Your Service Name]. These terms and conditions outline the rules and regulations for the use of [Your Service Name]'s Website, located at [Your Website URL].

By accessing this website, we assume you accept these terms and conditions. Do not continue to use [Your Service Name] if you do not agree to take all of the terms and conditions stated on this page.`
    },
    {
      title: 'User Accounts',
      content: `## User Accounts

When you create an account with us, you must provide information that is accurate, complete, and current at all times. You are responsible for safeguarding the password and for all activities that occur under your account.`
    },
    {
      title: 'Privacy Policy',
      content: `## Privacy Policy

Your privacy is important to us. Please review our Privacy Policy, which also governs your use of the Service, to understand our practices.`
    },
    {
      title: 'Termination',
      content: `## Termination

We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.`
    },
  ];

  return (
    <div className="create-tos-page">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <div className="header-text">
              <h1 className="page-title" data-testid="create-tos-title">
                <FileText className="title-icon" />
                Create Terms of Service
              </h1>
              <p className="page-description">
                Create a comprehensive Terms of Service document with our intuitive markdown editor.
                Your document will be ready for digital signatures with identity verification.
              </p>
            </div>
            <div className="header-actions">
              {savedDraft && (
                <div className="draft-info">
                  <Badge variant="secondary">
                    <Save size={12} />
                    Draft saved {new Date(savedDraft).toLocaleTimeString()}
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={clearDraft}>
                    Clear Draft
                  </Button>
                </div>
              )}
              <Button
                variant="outline"
                onClick={loadDraft}
                data-testid="load-draft-btn"
              >
                Load Draft
              </Button>
            </div>
          </div>
        </div>

        <div className="editor-layout">
          {/* Main Editor */}
          <div className="editor-main">
            <Card className="editor-card">
              <CardHeader className="editor-header">
                <div className="editor-header-content">
                  <div className="editor-title">
                    <CardTitle>Document Editor</CardTitle>
                    <CardDescription>
                      Use markdown syntax for formatting. Preview your document in real-time.
                    </CardDescription>
                  </div>
                  <div className="editor-stats">
                    <Badge variant="outline">{wordCount} words</Badge>
                    <Badge variant="outline">{formData.content.length} characters</Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="editor-content">
                {/* Title Input */}
                <div className="form-group">
                  <Label htmlFor="tos-title">Document Title</Label>
                  <Input
                    id="tos-title"
                    placeholder="e.g., Terms of Service for My App"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    data-testid="tos-title-input"
                  />
                </div>

                {/* Description Input */}
                <div className="form-group">
                  <Label htmlFor="tos-description">Description (Optional)</Label>
                  <Input
                    id="tos-description"
                    placeholder="Brief description of your terms"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    data-testid="tos-description-input"
                  />
                </div>

                {/* Markdown Toolbar */}
                <div className="markdown-toolbar">
                  <div className="toolbar-section">
                    <span className="toolbar-label">Formatting:</span>
                    {markdownTools.map((tool, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => insertMarkdownText(tool.text)}
                        title={tool.label}
                        className="toolbar-btn"
                        data-testid={`markdown-${tool.label.toLowerCase().replace(' ', '-')}`}
                      >
                        {tool.icon}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Tabs for Edit/Preview */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="editor-tabs">
                  <TabsList>
                    <TabsTrigger value="edit" data-testid="edit-tab">
                      <Edit size={16} />
                      Edit
                    </TabsTrigger>
                    <TabsTrigger value="preview" data-testid="preview-tab">
                      <Eye size={16} />
                      Preview
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="edit" className="tab-content">
                    <Textarea
                      ref={textareaRef}
                      placeholder="Enter your Terms of Service content here...

You can use markdown formatting:
# Large heading
## Medium heading
**Bold text**
*Italic text*
- List items
[Link text](https://example.com)"
                      value={formData.content}
                      onChange={(e) => handleInputChange('content', e.target.value)}
                      className="content-editor"
                      data-testid="tos-content-editor"
                    />
                  </TabsContent>
                  
                  <TabsContent value="preview" className="tab-content">
                    <div className="content-preview" data-testid="tos-content-preview">
                      {previewHtml ? (
                        <div 
                          className="preview-html"
                          dangerouslySetInnerHTML={{ __html: previewHtml }}
                        />
                      ) : (
                        <div className="preview-empty">
                          <FileText size={48} />
                          <p>Start writing to see your preview</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="editor-sidebar">
            {/* Quick Templates */}
            <Card className="sidebar-card">
              <CardHeader>
                <CardTitle className="sidebar-title">Quick Templates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="template-list">
                  {templateSections.map((template, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      size="sm"
                      className="template-btn"
                      onClick={() => {
                        const newContent = formData.content + '\n\n' + template.content;
                        handleInputChange('content', newContent);
                        setActiveTab('edit');
                        toast.success(`${template.title} template added`);
                      }}
                      data-testid={`template-${template.title.toLowerCase().replace(' ', '-')}`}
                    >
                      <FileText size={14} />
                      {template.title}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Settings */}
            <Card className="sidebar-card">
              <CardHeader>
                <CardTitle className="sidebar-title">
                  <Settings size={16} />
                  Document Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="settings-list">
                  <div className="setting-item">
                    <div className="setting-info">
                      <Label className="setting-label">Public Document</Label>
                      <p className="setting-description">
                        Allow anyone to view and sign this document
                      </p>
                    </div>
                    <Switch
                      checked={formData.isPublic}
                      onCheckedChange={(checked) => handleInputChange('isPublic', checked)}
                      data-testid="public-document-switch"
                    />
                  </div>
                  
                  <div className="setting-item">
                    <div className="setting-info">
                      <Label className="setting-label">Allow Comments</Label>
                      <p className="setting-description">
                        Let signers leave comments on the document
                      </p>
                    </div>
                    <Switch
                      checked={formData.allowComments}
                      onCheckedChange={(checked) => handleInputChange('allowComments', checked)}
                      data-testid="allow-comments-switch"
                    />
                  </div>
                  
                  <div className="setting-item">
                    <div className="setting-info">
                      <Label className="setting-label">Require All Connections</Label>
                      <p className="setting-description">
                        Require all identity verifications (Discord, Twitter, and wallet)
                      </p>
                    </div>
                    <Switch
                      checked={formData.requireAllConnections}
                      onCheckedChange={(checked) => handleInputChange('requireAllConnections', checked)}
                      data-testid="require-all-connections-switch"
                    />
                  </div>
                  
                  <div className="setting-item">
                    <div className="setting-info">
                      <Label className="setting-label">Password Protected</Label>
                      <p className="setting-description">
                        Require a password to view this document
                      </p>
                    </div>
                    <Switch
                      checked={formData.passwordProtected}
                      onCheckedChange={(checked) => handleInputChange('passwordProtected', checked)}
                      data-testid="password-protected-switch"
                    />
                  </div>
                  
                  {formData.passwordProtected && (
                    <div className="setting-item">
                      <div className="setting-info">
                        <Label htmlFor="tos-password" className="setting-label">Document Password</Label>
                        <Input
                          id="tos-password"
                          type="password"
                          placeholder="Enter password for this document"
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          data-testid="document-password-input"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="sidebar-card">
              <CardContent>
                <div className="action-buttons">
                  <Button
                    onClick={handleSave}
                    disabled={isLoading || !formData.title.trim() || !formData.content.trim()}
                    className="save-btn"
                    data-testid="save-tos-btn"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Create Document
                      </>
                    )}
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={saveDraft}
                    disabled={!formData.title.trim() && !formData.content.trim()}
                    data-testid="save-draft-btn"
                  >
                    <Save size={16} />
                    Save Draft
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <style jsx>{`
        .create-tos-page {
          min-height: calc(100vh - 80px);
          padding: 2rem 0;
          background: var(--color-background);
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .header-content {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 2rem;
        }

        .header-text {
          flex: 1;
        }

        .page-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          color: var(--color-text-primary);
        }

        .title-icon {
          color: var(--color-primary);
        }

        .page-description {
          color: var(--color-text-secondary);
          font-size: 1.125rem;
          line-height: 1.6;
          max-width: 600px;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .draft-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .editor-layout {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 2rem;
          align-items: start;
        }

        .editor-main {
          min-height: 600px;
        }

        .editor-card {
          height: 100%;
        }

        .editor-header {
          border-bottom: 1px solid var(--color-border);
        }

        .editor-header-content {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
        }

        .editor-stats {
          display: flex;
          gap: 0.5rem;
        }

        .editor-content {
          padding: 1.5rem;
          height: calc(100% - 120px);
          display: flex;
          flex-direction: column;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .markdown-toolbar {
          margin-bottom: 1rem;
          padding: 0.75rem;
          background: var(--color-surface);
          border-radius: 0.5rem;
          border: 1px solid var(--color-border);
        }

        .toolbar-section {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .toolbar-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--color-text-secondary);
          margin-right: 0.5rem;
        }

        .toolbar-btn {
          min-width: 2rem;
          height: 2rem;
          padding: 0;
          font-weight: 600;
        }

        .editor-tabs {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .tab-content {
          flex: 1;
          margin-top: 1rem;
        }

        .content-editor {
          min-height: 400px;
          resize: vertical;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: 0.875rem;
          line-height: 1.6;
        }

        .content-preview {
          min-height: 400px;
          padding: 1.5rem;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 0.5rem;
          overflow-y: auto;
        }

        .preview-html {
          color: var(--color-text-primary);
          line-height: 1.7;
        }

        .preview-html h1 {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: var(--color-text-primary);
        }

        .preview-html h2 {
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          margin-top: 2rem;
          color: var(--color-text-primary);
        }

        .preview-html h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          margin-top: 1.5rem;
          color: var(--color-text-primary);
        }

        .preview-html p {
          margin-bottom: 1rem;
          color: var(--color-text-secondary);
        }

        .preview-html ul {
          margin-bottom: 1rem;
          padding-left: 1.5rem;
        }

        .preview-html li {
          margin-bottom: 0.25rem;
          color: var(--color-text-secondary);
        }

        .preview-html strong {
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .preview-html em {
          font-style: italic;
        }

        .preview-html a {
          color: var(--color-primary);
          text-decoration: underline;
        }

        .preview-html a:hover {
          text-decoration: none;
        }

        .preview-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--color-text-muted);
          gap: 1rem;
        }

        .editor-sidebar {
          position: sticky;
          top: 100px;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .sidebar-card {
          background: var(--color-surface-elevated);
        }

        .sidebar-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1rem;
        }

        .template-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .template-btn {
          justify-content: flex-start;
          height: auto;
          padding: 0.75rem;
          text-align: left;
          gap: 0.5rem;
        }

        .settings-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .setting-item {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
        }

        .setting-info {
          flex: 1;
        }

        .setting-label {
          display: block;
          font-weight: 500;
          margin-bottom: 0.25rem;
        }

        .setting-description {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          line-height: 1.4;
        }

        .action-buttons {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .save-btn {
          background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .editor-layout {
            grid-template-columns: 1fr;
          }

          .editor-sidebar {
            position: relative;
            top: 0;
            order: -1;
          }
        }

        @media (max-width: 768px) {
          .create-tos-page {
            padding: 1rem 0;
          }

          .header-content {
            flex-direction: column;
            gap: 1rem;
          }

          .header-actions {
            width: 100%;
            justify-content: flex-start;
          }

          .page-title {
            font-size: 1.5rem;
          }

          .toolbar-section {
            justify-content: flex-start;
          }

          .markdown-toolbar {
            padding: 0.5rem;
          }

          .editor-content {
            padding: 1rem;
          }
        }

        @media (max-width: 640px) {
          .editor-stats {
            flex-direction: column;
            gap: 0.25rem;
          }

          .toolbar-label {
            width: 100%;
            margin-bottom: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default CreateTOS;