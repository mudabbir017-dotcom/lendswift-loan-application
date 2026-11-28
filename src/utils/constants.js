export const LOAN_TYPE_PERSONAL = 'personal';
export const LOAN_TYPE_HOME = 'home';
export const LOAN_TYPE_BUSINESS = 'business';
export const MAX_AGE_AT_MATURITY = 65;
export const LOAN = {
  personal: {
    label: 'Personal', max: 1e6, ten: [12, 60], rate: 10.5, coAbove: 5e5,
  },
  home: {
    label: 'Home', max: 1e7, ten: [60, 360], rate: 8.5, coAbove: 0,
  },
  business: {
    label: 'Business', max: 5e6, ten: [12, 120], rate: 14, coAbove: 2e6,
  },
};
export const PURPOSES = {
  personal: ['Medical', 'Wedding', 'Travel', 'Education', 'Debt consolidation'],
  home: ['Purchase', 'Construction', 'Renovation', 'Balance transfer'],
  business: ['Working capital', 'Equipment', 'Expansion', 'Inventory'],
};
export const GRIEVANCE = {
  name: 'Ms. Anjali Rao, Nodal Grievance Officer', phone: '+91-40-5555-0100', email: 'grievance@lendswift.in', ombudsman: 'https://cms.rbi.org.in', coolingOffDays: 3,
};
export const COMPANIES = ['Tata Consultancy Services', 'Infosys', 'Wipro', 'HCL Technologies', 'Tech Mahindra', 'Reliance Industries', 'HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Larsen & Toubro', 'Mahindra & Mahindra', 'Bharti Airtel', 'Accenture India', 'Cognizant', 'Capgemini India', 'Amazon India', 'Flipkart', 'Zomato', 'Infosys BPM', 'Bajaj Finserv', 'Asian Paints', 'ITC Limited', 'Hindustan Unilever', 'Maruti Suzuki', 'Apollo Hospitals', 'Deloitte India', 'Ernst & Young India'];
