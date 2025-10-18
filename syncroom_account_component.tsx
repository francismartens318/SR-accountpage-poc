import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

// Mock Stripe sandbox test key
const STRIPE_PUBLIC_KEY = 'pk_test_demo_key_replace_in_production';

// Local scenarios fixture - POC only
const SCENARIOS = [
  {
    id: 'int_scenario_1',
    name: 'Jira A ↔ Salesforce',
    node_types: ['jira-cloud', 'salesforce'],
    subscription_id: 'sub_test_1',
    plan: 'professional',
    issues_under_sync: 1200,
    tier_limit: 2000,
    status: 'ACTIVE_UNDER_CAP',
    renewal_date: '2025-11-15',
    billing_period: 'monthly',
    created_at: '2025-08-15',
  },
  {
    id: 'int_scenario_2',
    name: 'Azure DevOps ↔ GitHub',
    node_types: ['azure-devops', 'github'],
    subscription_id: 'sub_test_2',
    plan: 'starter',
    issues_under_sync: 550,
    tier_limit: 500,
    status: 'ACTIVE_OVER_CAP',
    renewal_date: '2025-10-20',
    billing_period: 'monthly',
    created_at: '2025-09-20',
  },
  {
    id: 'int_scenario_3',
    name: 'Zendesk ↔ ServiceNow',
    node_types: ['zendesk', 'servicenow'],
    subscription_id: 'sub_test_3',
    plan: 'trial',
    issues_under_sync: 45,
    tier_limit: 50,
    status: 'TRIAL',
    renewal_date: '2025-10-20',
    billing_period: 'monthly',
    created_at: '2025-09-20',
  },
  {
    id: 'int_scenario_4',
    name: 'Internal Jira',
    node_types: ['jira-cloud'],
    subscription_id: 'sub_test_4',
    plan: 'professional',
    issues_under_sync: 0,
    tier_limit: 2000,
    status: 'EXPIRED',
    renewal_date: null,
    billing_period: 'monthly',
    created_at: '2025-05-15',
    cancelled_at: '2025-10-10',
  },
  {
    id: 'int_scenario_5',
    name: 'Multi-Org Network',
    node_types: ['jira-cloud', 'github', 'azure-devops'],
    subscription_id: 'sub_test_5',
    plan: 'professional',
    issues_under_sync: 1800,
    tier_limit: 2000,
    status: 'ACTIVE_UNDER_CAP',
    renewal_date: '2025-11-01',
    billing_period: 'annual',
    created_at: '2025-08-01',
  },
  {
    id: 'int_scenario_6',
    name: 'Legacy Jira',
    node_types: ['jira-server'],
    subscription_id: 'sub_test_6',
    plan: 'scale',
    issues_under_sync: 1500,
    tier_limit: 10000,
    status: 'ACTIVE_UNDER_CAP',
    renewal_date: '2025-11-15',
    billing_period: 'monthly',
    created_at: '2025-08-15',
    pending_downgrade: { target_plan: 'professional', effective_date: '2025-11-15' },
  },
];

// Mock pricing table
const PRICING_TABLE = [
  {
    product_id: 'prod_trial',
    plan_name: 'Trial',
    supported_node_types: ['jira-cloud', 'jira-server', 'azure-devops', 'github', 'zendesk', 'servicenow', 'salesforce'],
    capacity: 50,
    prices: { monthly: { price_id: 'price_trial_mo', amount: 0 }, annual: { price_id: 'price_trial_yr', amount: 0 } },
  },
  {
    product_id: 'prod_starter',
    plan_name: 'Starter',
    supported_node_types: ['jira-cloud', 'github'],
    capacity: 500,
    prices: { monthly: { price_id: 'price_starter_mo', amount: 1900 }, annual: { price_id: 'price_starter_yr', amount: 22900 } },
  },
  {
    product_id: 'prod_professional',
    plan_name: 'Professional',
    supported_node_types: ['jira-cloud', 'jira-server', 'azure-devops', 'github', 'zendesk'],
    capacity: 2000,
    prices: { monthly: { price_id: 'price_prof_mo', amount: 4900 }, annual: { price_id: 'price_prof_yr', amount: 56900 } },
  },
  {
    product_id: 'prod_scale',
    plan_name: 'Scale',
    supported_node_types: ['jira-cloud', 'jira-server', 'azure-devops', 'github', 'zendesk', 'servicenow', 'salesforce'],
    capacity: 10000,
    prices: { monthly: { price_id: 'price_scale_mo', amount: 19900 }, annual: { price_id: 'price_scale_yr', amount: 238900 } },
  },
  {
    product_id: 'prod_enterprise',
    plan_name: 'Enterprise',
    supported_node_types: ['jira-cloud', 'jira-server', 'azure-devops', 'github', 'zendesk', 'servicenow', 'salesforce'],
    capacity: Infinity,
    prices: { monthly: { price_id: null, amount: null }, annual: { price_id: null, amount: null } },
  },
];

// Mock invoice history
const MOCK_INVOICES = [
  {
    invoice_id: 'inv_001',
    integration_id: 'int_scenario_1',
    integration_name: 'Jira A ↔ Salesforce',
    amount: 4900,
    billing_period_start: '2025-10-15',
    billing_period_end: '2025-11-15',
    status: 'PAID',
    date: '2025-10-15',
  },
  {
    invoice_id: 'inv_002',
    integration_id: 'int_scenario_1',
    integration_name: 'Jira A ↔ Salesforce',
    amount: 4900,
    billing_period_start: '2025-09-15',
    billing_period_end: '2025-10-15',
    status: 'PAID',
    date: '2025-09-15',
  },
  {
    invoice_id: 'inv_003',
    integration_id: 'int_scenario_5',
    integration_name: 'Multi-Org Network',
    amount: 56900,
    billing_period_start: '2025-08-01',
    billing_period_end: '2025-09-01',
    status: 'PAID',
    date: '2025-08-01',
  },
];

const AccountPage = () => {
  const [activeTab, setActiveTab] = useState('subscriptions');
  const [selectedScenario, setSelectedScenario] = useState('int_scenario_1');
  const [subscriptions, setSubscriptions] = useState(SCENARIOS);
  const [invoices] = useState(MOCK_INVOICES);
  const [filters, setFilters] = useState({ status: '', plan: '' });
  const [modals, setModals] = useState({ upgrade: null, downgrade: null, cancel: null, enterprise: null });
  const [formData, setFormData] = useState({
    downgradeReason: '',
    downgradeAwareness: false,
    downgradeFeedback: '',
    cancelReason: '',
    cancelLikelihood: '',
    cancelFeedback: '',
    cancelRetentionOptIn: false,
    enterpriseEmail: 'user@company.com',
    enterpriseOrg: 'My Company',
  });
  const [slackLog, setSlackLog] = useState([]);

  const postToSlack = (message) => {
    const timestamp = new Date().toLocaleTimeString();
    setSlackLog((prev) => [...prev, { timestamp, message }]);
    console.log('[MOCK SLACK #sales]', message);
  };

  const getStatusBadge = (status) => {
    const badges = {
      ACTIVE_UNDER_CAP: { color: 'bg-green-100 text-green-800', icon: '✓', label: 'Active & Under Capacity' },
      ACTIVE_OVER_CAP: { color: 'bg-orange-100 text-orange-800', icon: '⚠', label: 'Over Capacity' },
      TRIAL: { color: 'bg-blue-100 text-blue-800', icon: '⊙', label: 'Trial' },
      EXPIRED: { color: 'bg-red-100 text-red-800', icon: '✕', label: 'Expired' },
      SCHEDULED_FOR_CANCELLATION: { color: 'bg-gray-100 text-gray-800', icon: '−', label: 'Cancelling' },
    };
    return badges[status] || badges.ACTIVE_UNDER_CAP;
  };

  const getCapacityPercent = (used, limit) => {
    if (limit === Infinity) return 0;
    return Math.round((used / limit) * 100);
  };

  const filteredSubscriptions = subscriptions.filter((sub) => {
    if (filters.status && sub.status !== filters.status) return false;
    if (filters.plan && sub.plan !== filters.plan) return false;
    return true;
  });

  const CapacityBar = ({ used, limit }) => {
    if (limit === Infinity) return <span className="text-sm text-gray-600">Unlimited</span>;
    const percent = getCapacityPercent(used, limit);
    let barColor = 'bg-green-500';
    if (percent >= 80 && percent < 100) barColor = 'bg-yellow-500';
    if (percent >= 100) barColor = 'bg-red-500';
    return (
      <div className="w-full h-2 bg-gray-200 rounded">
        <div className={`${barColor} h-2 rounded`} style={{ width: `${Math.min(percent, 100)}%` }}></div>
      </div>
    );
  };

  const openUpgradeModal = (integration) => setModals({ ...modals, upgrade: integration });
  const openDowngradeModal = (integration) => {
    setFormData({ ...formData, downgradeReason: '', downgradeAwareness: false, downgradeFeedback: '' });
    setModals({ ...modals, downgrade: integration });
  };
  const openCancelModal = (integration) => {
    setFormData({ ...formData, cancelReason: '', cancelLikelihood: '', cancelFeedback: '', cancelRetentionOptIn: false });
    setModals({ ...modals, cancel: integration });
  };
  const openEnterpriseModal = (integration) => setModals({ ...modals, enterprise: integration });

  const handleUpgrade = (newPlan) => {
    const currentSub = modals.upgrade;
    const newPricing = PRICING_TABLE.find((p) => p.plan_name.toLowerCase() === newPlan.toLowerCase());
    const updatedSub = {
      ...currentSub,
      plan: newPlan.toLowerCase(),
      tier_limit: newPricing.capacity,
      status: currentSub.issues_under_sync < newPricing.capacity ? 'ACTIVE_UNDER_CAP' : 'ACTIVE_OVER_CAP',
    };
    setSubscriptions(subscriptions.map((s) => (s.id === currentSub.id ? updatedSub : s)));
    postToSlack(`✅ Upgrade: ${currentSub.name} → ${newPlan} (Self-serve, immediate effect)`);
    setModals({ ...modals, upgrade: null });
  };

  const handleDowngrade = (newPlan) => {
    const currentSub = modals.downgrade;
    const newPricing = PRICING_TABLE.find((p) => p.plan_name.toLowerCase() === newPlan.toLowerCase());
    const capacityRisk = currentSub.issues_under_sync >= newPricing.capacity;
    const updatedSub = {
      ...currentSub,
      pending_downgrade: { target_plan: newPlan.toLowerCase(), effective_date: currentSub.renewal_date },
    };
    setSubscriptions(subscriptions.map((s) => (s.id === currentSub.id ? updatedSub : s)));
    postToSlack(
      `⬇️ Downgrade: ${currentSub.name} ${currentSub.plan} → ${newPlan} (Effective ${currentSub.renewal_date})\nReason: ${formData.downgradeReason}\nCapacity Risk: ${capacityRisk ? 'YES' : 'NO'}\nFeedback: ${formData.downgradeFeedback || 'None'}`
    );
    setModals({ ...modals, downgrade: null });
  };

  const handleCancel = () => {
    const currentSub = modals.cancel;
    const updatedSub = { ...currentSub, status: 'SCHEDULED_FOR_CANCELLATION', cancelled_at: new Date().toISOString() };
    setSubscriptions(subscriptions.map((s) => (s.id === currentSub.id ? updatedSub : s)));
    postToSlack(
      `❌ Cancellation: ${currentSub.name}\nReason: ${formData.cancelReason}\nReturn Likelihood: ${formData.cancelLikelihood}\nRetention Opt-in: ${formData.cancelRetentionOptIn ? 'YES' : 'NO'}\nFeedback: ${formData.cancelFeedback || 'None'}`
    );
    setModals({ ...modals, cancel: null });
  };

  const handleEnterpriseInquiry = () => {
    postToSlack(
      `🚀 Enterprise Inquiry: ${formData.enterpriseEmail}, ${formData.enterpriseOrg}\nIntegration: ${modals.enterprise.name}\nCurrent Usage: ${modals.enterprise.issues_under_sync} issues`
    );
    setModals({ ...modals, enterprise: null });
    alert('Sales team contacted! Expect outreach within 24 hours.');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Account</h1>
          <p className="text-gray-600">Manage subscriptions, billing, and integrations</p>
        </div>

        {/* POC Scenario Selector */}
        <div className="mb-6 bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
          <label className="block text-sm font-semibold text-yellow-900 mb-2">POC Mode: Select Scenario</label>
          <select
            value={selectedScenario}
            onChange={(e) => setSelectedScenario(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {subscriptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.status})
              </option>
            ))}
          </select>
          <p className="text-xs text-yellow-700 mt-2">
            Mock Slack #sales notifications logged below. In production, remove this selector.
          </p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('subscriptions')}
            className={`px-6 py-3 font-semibold ${
              activeTab === 'subscriptions'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Subscriptions
          </button>
          <button
            onClick={() => setActiveTab('invoices')}
            className={`px-6 py-3 font-semibold ${
              activeTab === 'invoices'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Invoices
          </button>
          <button
            onClick={() => setActiveTab('slack-log')}
            className={`px-6 py-3 font-semibold ${
              activeTab === 'slack-log'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Mock Slack #sales
          </button>
        </div>

        {/* Subscriptions Tab */}
        {activeTab === 'subscriptions' && (
          <div>
            <div className="mb-6 flex gap-4">
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE_UNDER_CAP">Active & Under Capacity</option>
                <option value="ACTIVE_OVER_CAP">Over Capacity</option>
                <option value="TRIAL">Trial</option>
                <option value="EXPIRED">Expired</option>
              </select>
              <select
                value={filters.plan}
                onChange={(e) => setFilters({ ...filters, plan: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">All Plans</option>
                <option value="trial">Trial</option>
                <option value="starter">Starter</option>
                <option value="professional">Professional</option>
                <option value="scale">Scale</option>
              </select>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-100 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Integration</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Usage</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Plan</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Renewal</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredSubscriptions.map((sub) => {
                    const badge = getStatusBadge(sub.status);
                    return (
                      <tr key={sub.id} className={sub.id === selectedScenario ? 'bg-blue-50' : ''}>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{sub.name}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.color}`}>
                            {badge.icon} {badge.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="w-32">
                            <div className="text-xs font-semibold text-gray-600 mb-1">
                              {sub.issues_under_sync} / {sub.tier_limit === Infinity ? '∞' : sub.tier_limit}
                            </div>
                            <CapacityBar used={sub.issues_under_sync} limit={sub.tier_limit} />
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 capitalize">{sub.plan}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {sub.renewal_date ? sub.renewal_date : '—'}
                          {sub.pending_downgrade && (
                            <div className="text-xs text-orange-600 mt-1">
                              ⬇️ Downgrade pending ({sub.pending_downgrade.effective_date})
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="relative group">
                            <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-xs font-semibold">
                              ⋮
                            </button>
                            <div className="hidden group-hover:block absolute right-0 mt-1 bg-white border border-gray-200 rounded shadow-lg z-10 min-w-max">
                              {sub.status !== 'EXPIRED' && (
                                <>
                                  <button
                                    onClick={() => openUpgradeModal(sub)}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                  >
                                    Upgrade
                                  </button>
                                  <button
                                    onClick={() => openDowngradeModal(sub)}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                  >
                                    Downgrade
                                  </button>
                                  <button
                                    onClick={() => openCancelModal(sub)}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                              {(sub.status === 'EXPIRED' || sub.status === 'SCHEDULED_FOR_CANCELLATION') && (
                                <button
                                  onClick={() => openUpgradeModal(sub)}
                                  className="block w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-gray-100 font-semibold"
                                >
                                  Reactivate
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Invoices Tab */}
        {activeTab === 'invoices' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Invoice ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Integration</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Amount</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Billing Period</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invoices.map((inv) => (
                  <tr key={inv.invoice_id}>
                    <td className="px-6 py-4 text-sm font-mono text-gray-600">{inv.invoice_id}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{inv.integration_name}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">${(inv.amount / 100).toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {inv.billing_period_start} to {inv.billing_period_end}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button className="text-blue-600 hover:underline text-sm">View PDF</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Mock Slack Log Tab */}
        {activeTab === 'slack-log' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">#sales Channel Activity (Mock)</h3>
            {slackLog.length === 0 ? (
              <p className="text-gray-600">No activity yet. Try upgrading, downgrading, or canceling a subscription.</p>
            ) : (
              <div className="space-y-4">
                {slackLog.map((log, idx) => (
                  <div key={idx} className="bg-gray-50 border border-gray-200 p-4 rounded text-sm font-mono">
                    <div className="text-gray-600 text-xs mb-1">{log.timestamp}</div>
                    <div className="text-gray-900 whitespace-pre-wrap">{log.message}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Upgrade Modal */}
        {modals.upgrade && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">Upgrade {modals.upgrade.name}</h2>
                <button onClick={() => setModals({ ...modals, upgrade: null })} className="text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>

              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded">
                <div className="text-sm font-semibold text-gray-900 mb-3">
                  Current: <span className="text-blue-600 capitalize">{modals.upgrade.plan}</span>
                </div>
                <div className="space-y-2 text-sm">
                  {PRICING_TABLE.filter((p) => p.plan_name.toLowerCase() !== modals.upgrade.plan && p.plan_name !== 'Trial').map(
                    (plan) => (
                      <button
                        key={plan.product_id}
                        onClick={() => handleUpgrade(plan.plan_name)}
                        className="block w-full text-left p-3 border border-gray-300 rounded hover:bg-gray-50 hover:border-blue-500"
                      >
                        <div className="font-semibold text-gray-900 capitalize">{plan.plan_name}</div>
                        <div className="text-xs text-gray-600">
                          {plan.capacity === Infinity ? 'Unlimited' : `${plan.capacity} issues`} • $
                          {plan.prices.monthly.amount ? (plan.prices.monthly.amount / 100).toFixed(2) : 'Custom'}/mo
                        </div>
                      </button>
                    )
                  )}
                </div>
              </div>

              <button
                onClick={() => {
                  openEnterpriseModal(modals.upgrade);
                  setModals({ ...modals, upgrade: null });
                }}
                className="w-full px-4 py-2 mb-4 bg-purple-600 text-white rounded hover:bg-purple-700 text-sm font-semibold"
              >
                Contact Sales for Enterprise
              </button>

              <button
                onClick={() => setModals({ ...modals, upgrade: null })}
                className="w-full px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Downgrade Modal */}
        {modals.downgrade && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 max-h-96 overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">Downgrade {modals.downgrade.name}</h2>
                <button onClick={() => setModals({ ...modals, downgrade: null })} className="text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>

              {modals.downgrade.issues_under_sync >= 500 && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded flex gap-2">
                  <AlertTriangle size={16} className="text-yellow-700 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-700">
                    Your integration has {modals.downgrade.issues_under_sync} issues. Downgrading to Starter (500 limit) will block new
                    issue sync at renewal.
                  </div>
                </div>
              )}

              <div className="mb-6 space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Why are you downgrading?</label>
                  <select
                    value={formData.downgradeReason}
                    onChange={(e) => setFormData({ ...formData, downgradeReason: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  >
                    <option value="">Select reason</option>
                    <option value="cost">Cost reduction</option>
                    <option value="feature-not-needed">Feature not needed</option>
                    <option value="lower-usage">Lower usage</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <input
                      type="checkbox"
                      checked={formData.downgradeAwareness}
                      onChange={(e) => setFormData({ ...formData, downgradeAwareness: e.target.checked })}
                      className="rounded"
                    />
                    I understand this will block new issue sync if usage exceeds the new tier
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Additional feedback (optional)</label>
                  <textarea
                    value={formData.downgradeFeedback}
                    onChange={(e) => setFormData({ ...formData, downgradeFeedback: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                    rows="2"
                  />
                </div>
              </div>

              <button
                onClick={() => handleDowngrade('Starter')}
                disabled={!formData.downgradeAwareness}
                className="w-full px-4 py-2 mb-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300 text-sm font-semibold"
              >
                Confirm Downgrade
              </button>
              <button
                onClick={() => setModals({ ...modals, downgrade: null })}
                className="w-full px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Cancel Modal */}
        {modals.cancel && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 max-h-96 overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">Cancel {modals.cancel.name}</h2>
                <button onClick={() => setModals({ ...modals, cancel: null })} className="text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>

              <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded text-sm text-gray-700">
                Your subscription remains active until {modals.cancel.renewal_date}. You can reactivate anytime.
              </div>

              <div className="mb-6 space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Why are you canceling?</label>
                  <select
                    value={formData.cancelReason}
                    onChange={(e) => setFormData({ ...formData, cancelReason: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  >
                    <option value="">Select reason</option>
                    <option value="reducing-spend">Reducing spend</option>
                    <option value="not-using">Not using integration</option>
                    <option value="switching">Switching platforms</option>
                    <option value="issues">Issues with product</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">How likely are you to return?</label>
                  <div className="space-y-2">
                    {['very-likely', 'somewhat-likely', 'not-likely'].map((opt) => (
                      <label key={opt} className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name="likelihood"
                          value={opt}
                          checked={formData.cancelLikelihood === opt}
                          onChange={(e) => setFormData({ ...formData, cancelLikelihood: e.target.value })}
                          className="rounded-full"
                        />
                        {opt.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Additional feedback (optional)</label>
                  <textarea
                    value={formData.cancelFeedback}
                    onChange={(e) => setFormData({ ...formData, cancelFeedback: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                    rows="2"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <input
                    type="checkbox"
                    checked={formData.cancelRetentionOptIn}
                    onChange={(e) => setFormData({ ...formData, cancelRetentionOptIn: e.target.checked })}
                    className="rounded"
                  />
                  Email me with retention offers
                </label>
              </div>

              <button
                onClick={handleCancel}
                className="w-full px-4 py-2 mb-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-semibold"
              >
                Cancel Subscription
              </button>
              <button
                onClick={() => setModals({ ...modals, cancel: null })}
                className="w-full px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm font-semibold"
              >
                Don't Cancel
              </button>
            </div>
          </div>
        )}

        {/* Enterprise Modal */}
        {modals.enterprise && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">Upgrade to Enterprise</h2>
                <button onClick={() => setModals({ ...modals, enterprise: null })} className="text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>

              <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded">
                <p className="text-sm text-purple-900">Interested in Enterprise features? Our sales team will contact you within 24 hours.</p>
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Email</label>
                  <input
                    type="text"
                    value={formData.enterpriseEmail}
                    onChange={(e) => setFormData({ ...formData, enterpriseEmail: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Organization</label>
                  <input
                    type="text"
                    value={formData.enterpriseOrg}
                    onChange={(e) => setFormData({ ...formData, enterpriseOrg: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>

              <button
                onClick={handleEnterpriseInquiry}
                className="w-full px-4 py-2 mb-2 bg-purple-600 text-white rounded hover:bg-purple-700 text-sm font-semibold"
              >
                Contact Sales
              </button>
              <button
                onClick={() => setModals({ ...modals, enterprise: null })}
                className="w-full px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountPage;