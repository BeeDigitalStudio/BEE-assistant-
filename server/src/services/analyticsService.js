import { getStore } from '../repositories/dataStore.js';

export async function getDashboardAnalytics() {
  const store = getStore();
  const [leads, conversations] = await Promise.all([
    store.getAllLeadsForAnalytics(),
    store.getAllConversationsForAnalytics(),
  ]);

  const totalLeads = leads.length;
  const newInquiries = leads.filter((l) => l.status === 'New').length;
  const highPriorityLeads = leads.filter(
    (l) => l.lead_classification === 'High-priority lead'
  ).length;
  const qualifiedLeads = leads.filter((l) =>
    ['Qualified', 'Proposal Sent', 'Won'].includes(l.status)
  ).length;
  const wonLeads = leads.filter((l) => l.status === 'Won').length;
  const totalConversations = conversations.length;
  const escalatedConversations = conversations.filter((c) => c.is_escalated).length;

  const avgScore = totalLeads
    ? Math.round(leads.reduce((sum, l) => sum + (l.lead_score || 0), 0) / totalLeads)
    : 0;

  const conversationToLeadRate = totalConversations
    ? Number(((totalLeads / totalConversations) * 100).toFixed(1))
    : 0;

  const winRate = totalLeads ? Number(((wonLeads / totalLeads) * 100).toFixed(1)) : 0;

  const statusBreakdown = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {});

  const serviceBreakdown = leads.reduce((acc, lead) => {
    const key = lead.required_service || 'Unspecified';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const classificationBreakdown = {
    'High-priority lead': highPriorityLeads,
    'Potential lead': leads.filter((l) => l.lead_classification === 'Potential lead').length,
    'Early-stage inquiry': leads.filter((l) => l.lead_classification === 'Early-stage inquiry')
      .length,
  };

  return {
    summary: {
      totalLeads,
      newInquiries,
      highPriorityLeads,
      qualifiedLeads,
      wonLeads,
      avgScore,
      totalConversations,
      escalatedConversations,
      conversationToLeadRate,
      winRate,
    },
    statusBreakdown,
    serviceBreakdown,
    classificationBreakdown,
    recentConversations: conversations.slice(0, 6),
    recentLeads: leads.slice(0, 6),
  };
}
