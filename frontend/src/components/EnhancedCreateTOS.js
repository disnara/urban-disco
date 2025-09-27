import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Eye, Edit, Save, FileText, Settings, Loader2, 
  DollarSign, Shield, Coins, Zap
} from 'lucide-react';
import { toast } from 'sonner';

const EnhancedCreateTOS = () => {
  const navigate = useNavigate();
  const textareaRef = useRef(null);
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    description: '',
    isPublic: true,
    allowComments: false,
    verificationOptions: ['wallet'],
    requirePayment: false,
    paymentAmount: 0,
    paymentCurrency: 'ETH',
    enableNftCertificate: false,
    tokenGateContract: '',
    tokenGateAmount: 0
  });
  
  const [activeTab, setActiveTab] = useState('edit');
  const [isLoading, setIsLoading] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');

  const verificationMethods = [
    { id: 'wallet', label: 'Crypto Wallet', icon: '🔗' },
    { id: 'discord', label: 'Discord', icon: '💬' },
    { id: 'twitter', label: 'Twitter/X', icon: '🐦' }
  ];

  useEffect(() => {
    setPreviewHtml(convertMarkdownToHtml(formData.content));
  }, [formData.content]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleVerificationChange = (method, checked) => {
    setFormData(prev => {
      const newOptions = checked 
        ? [...prev.verificationOptions, method]
        : prev.verificationOptions.filter(opt => opt !== method);
      
      return { ...prev, verificationOptions: newOptions };
    });
  };

  const convertMarkdownToHtml = (markdown) => {
    return markdown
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

    if (formData.verificationOptions.length === 0) {
      toast.error('Please select at least one verification method');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/tos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          content: formData.content,
          is_public: formData.isPublic,
          allow_comments: formData.allowComments,
          verification_options: formData.verificationOptions,
          require_payment: formData.requirePayment,
          payment_amount: formData.requirePayment ? parseFloat(formData.paymentAmount) : null,
          payment_currency: formData.paymentCurrency,
          enable_nft_certificate: formData.enableNftCertificate,
          token_gate_contract: formData.tokenGateContract || null,
          token_gate_amount: formData.tokenGateAmount || null
        })
      });

      if (!response.ok) throw new Error('Failed to create TOS');

      const tosDocument = await response.json();
      toast.success('TOS document created successfully!');
      navigate(`/tos/${tosDocument.id}`);
      
    } catch (error) {
      console.error('Failed to save TOS:', error);
      toast.error('Failed to create TOS document');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="create-tos-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title" data-testid="create-tos-title">
            <FileText className="title-icon" />
            Create Enhanced Terms of Service
          </h1>
          <p className="page-description">
            Create comprehensive Terms of Service with flexible verification, payments, and NFT features
          </p>
        </div>

        <div className="editor-layout">
          <div className="editor-main">
            <Card className="editor-card">
              <CardHeader className="editor-header-enhanced">
                <div className="header-left">
                  <CardTitle>Document Content</CardTitle>
                  <CardDescription>Write your terms using markdown formatting</CardDescription>
                </div>
                <div className="header-actions">
                  <Button
                    onClick={handleSave}
                    disabled={isLoading || !formData.title.trim() || !formData.content.trim()}
                    className="save-btn-header"
                    data-testid="save-tos-btn-header"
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
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="form-group">
                  <Label htmlFor="tos-title">Title</Label>
                  <Input
                    id="tos-title"
                    placeholder="Terms of Service for My App"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    data-testid="tos-title-input"
                  />
                </div>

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

                <Tabs value={activeTab} onValueChange={setActiveTab} className="editor-tabs">
                  <TabsList>
                    <TabsTrigger value="edit">
                      <Edit size={16} />
                      Edit
                    </TabsTrigger>
                    <TabsTrigger value="preview">
                      <Eye size={16} />
                      Preview
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="edit">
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
                  
                  <TabsContent value="preview">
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

          <div className="editor-sidebar">
            {/* Verification Settings */}
            <Card className="sidebar-card">
              <CardHeader>
                <CardTitle>
                  <Shield size={16} />
                  Verification Options
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="verification-methods">
                  {verificationMethods.map((method) => (
                    <div key={method.id} className="verification-item">
                      <div className="verification-info">
                        <span className="method-icon">{method.icon}</span>
                        <Label>{method.label}</Label>
                      </div>
                      <Checkbox
                        checked={formData.verificationOptions.includes(method.id)}
                        onCheckedChange={(checked) => handleVerificationChange(method.id, checked)}
                        data-testid={`verification-${method.id}`}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Payment Settings */}
            <Card className="sidebar-card">
              <CardHeader>
                <CardTitle>
                  <DollarSign size={16} />
                  Payment Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="setting-item">
                  <div className="setting-info">
                    <Label>Require Payment</Label>
                    <p className="setting-description">Charge users to sign this document</p>
                  </div>
                  <Switch
                    checked={formData.requirePayment}
                    onCheckedChange={(checked) => handleInputChange('requirePayment', checked)}
                    data-testid="require-payment-switch"
                  />
                </div>
                
                {formData.requirePayment && (
                  <div className="payment-config">
                    <div className="form-group">
                      <Label>Amount</Label>
                      <Input
                        type="number"
                        step="0.001"
                        value={formData.paymentAmount}
                        onChange={(e) => handleInputChange('paymentAmount', e.target.value)}
                        data-testid="payment-amount-input"
                      />
                    </div>
                    <div className="form-group">
                      <Label>Currency</Label>
                      <Select value={formData.paymentCurrency} onValueChange={(value) => handleInputChange('paymentCurrency', value)}>
                        <SelectTrigger data-testid="payment-currency-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ETH">ETH</SelectItem>
                          <SelectItem value="USDC">USDC</SelectItem>
                          <SelectItem value="USDT">USDT</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Web3 Features */}
            <Card className="sidebar-card">
              <CardHeader>
                <CardTitle>
                  <Zap size={16} />
                  Web3 Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="setting-item">
                  <div className="setting-info">
                    <Label>NFT Certificate</Label>
                    <p className="setting-description">Issue NFT certificates for signatures</p>
                  </div>
                  <Switch
                    checked={formData.enableNftCertificate}
                    onCheckedChange={(checked) => handleInputChange('enableNftCertificate', checked)}
                    data-testid="nft-certificate-switch"
                  />
                </div>

                <div className="form-group">
                  <Label>Token Gate Contract (Optional)</Label>
                  <Input
                    placeholder="0x..."
                    value={formData.tokenGateContract}
                    onChange={(e) => handleInputChange('tokenGateContract', e.target.value)}
                    data-testid="token-gate-contract-input"
                  />
                </div>

                {formData.tokenGateContract && (
                  <div className="form-group">
                    <Label>Minimum Token Amount</Label>
                    <Input
                      type="number"
                      value={formData.tokenGateAmount}
                      onChange={(e) => handleInputChange('tokenGateAmount', parseInt(e.target.value) || 0)}
                      data-testid="token-gate-amount-input"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Basic Settings */}
            <Card className="sidebar-card">
              <CardHeader>
                <CardTitle>
                  <Settings size={16} />
                  Basic Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="settings-list">
                  <div className="setting-item">
                    <div className="setting-info">
                      <Label>Public Document</Label>
                      <p className="setting-description">Allow anyone to view this document</p>
                    </div>
                    <Switch
                      checked={formData.isPublic}
                      onCheckedChange={(checked) => handleInputChange('isPublic', checked)}
                      data-testid="public-document-switch"
                    />
                  </div>
                  
                  <div className="setting-item">
                    <div className="setting-info">
                      <Label>Allow Comments</Label>
                      <p className="setting-description">Let signers leave comments</p>
                    </div>
                    <Switch
                      checked={formData.allowComments}
                      onCheckedChange={(checked) => handleInputChange('allowComments', checked)}
                      data-testid="allow-comments-switch"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="sidebar-card">
              <CardHeader>
                <CardTitle>
                  <Settings size={16} />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="quick-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('preview')}
                    className="w-full"
                  >
                    <Eye size={16} />
                    Preview Document
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      localStorage.setItem('tos_draft', JSON.stringify(formData));
                      toast.success('Draft saved!');
                    }}
                    className="w-full"
                    disabled={!formData.title && !formData.content}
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
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .page-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .title-icon {
          color: var(--color-primary);
        }

        .page-description {
          color: var(--color-text-secondary);
          font-size: 1.125rem;
          line-height: 1.6;
        }

        .editor-layout {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 2rem;
          align-items: start;
        }

        .editor-card {
          height: 100%;
        }

        .editor-header-enhanced {
          border-bottom: 1px solid var(--color-border);
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 2rem;
        }

        .header-left {
          flex: 1;
        }

        .header-actions {
          flex-shrink: 0;
        }

        .save-btn-header {
          background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
          min-width: 180px;
        }

        .editor-header {
          border-bottom: 1px solid var(--color-border);
        }

        .editor-header-content {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .content-editor {
          min-height: 300px;
          resize: vertical;
        }

        .content-preview {
          min-height: 300px;
          padding: 1.5rem;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 0.5rem;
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

        .verification-methods {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .verification-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .verification-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .method-icon {
          font-size: 1rem;
        }

        .setting-item {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .setting-info {
          flex: 1;
        }

        .setting-description {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          line-height: 1.4;
          margin-top: 0.25rem;
        }

        .payment-config {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--color-border);
        }

        .save-btn {
          background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
        }

        .quick-actions {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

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
      `}</style>
    </div>
  );
};

export default EnhancedCreateTOS;