export const headerMappings = {
  Asset: {
    id: 'Asset ID',
    asset_id: 'Asset Code',
    asset_name: 'Asset Name',
    description: 'Description',
    purchase_date: 'Purchase Date',
    manufacturer: 'Manufacturer',
    brand: 'Brand',
    cost_price: 'Cost Price',
    cost_currency: 'Currency',
    created_at: 'Created At',
    asset_user: 'Asset User',
    'asset_category.asset_category_name': 'Category',
    'supplier.company_name': 'Supplier',
  },
  Inventory: {
    id: 'Stock ID',
    part_number: 'Part Number',
    inventory_name: 'Item Name',
    quantity: 'Quantity',
    description: 'Description',
    unit: 'Unit',
    min_level: 'Minimum Level',
    max_level: 'Maximum Level',
    brand: 'Brand',
    cost_price: 'Cost Price',
    cost_currency: 'Currency',
    created_at: 'Created At',
    'inventory_category.inventory_category_name': 'Category',
    'supplier.company_name': 'Supplier',
    'location.name': 'Location',
  },
  Supplier: {
    id: 'Supplier ID',
    company_name: 'Company Name',
    company_email: 'Email',
    company_number: 'Contact Number',
    company_website: 'Website',
    contact_person_name: 'Contact Person',
    contact_person_number: 'Contact Person Number',
    geographic_scope: 'Geographic Scope',
    bank_name: 'Bank Name',
    bank_account_name: 'Account Name',
    bank_account_number: 'Account Number',
    payment_type: 'Payment Type',
    created_at: 'Created At',
  },
  Requisition: {
    id: 'Request ID',
    displayname: 'Request Id',
    description: 'Description',
    destination: 'Destination', // Flattened string from RequisitionData
    status: 'Request Status',
    user_name: 'Requestor', // Flattened string from RequisitionData
    created_at: 'Purchase Date',
  },
  Accounting: {
    id: 'Invoice ID',
    displayname: 'Invoice Number',
    summary: 'Summary',
    total_amount: 'Total Amount',
    tax: 'Tax',
    status: 'Payment Status',
    amount_paid: 'Amount Paid',
    created_at: 'Created At',
    'supplier.company_name': 'Supplier Name',
    'supplier.bank_name': 'Bank Name',
    'supplier.bank_account_name': 'Account Name',
    'supplier.bank_account_number': 'Account Number',
    'purchase_order.displayname': 'Purchase Order',
    'client.company_name': 'Client Name',
    'client.bank_name': 'Client Bank',
    'client.bank_account_name': 'Client Account Name',
    'client.bank_account_number': 'Client Account Number',
  },
  Client: {
    id: 'Client ID',
    company_name: 'Company Name',
    company_email: 'Email',
    company_number: 'Contact Number',
    company_website: 'Website',
    contact_person_name: 'Contact Person',
    contact_person_number: 'Contact Person Number',
    geographic_scope: 'Geographic Scope',
    bank_name: 'Bank Name',
    bank_account_name: 'Account Name',
    bank_account_number: 'Account Number',
    created_at: 'Created At',
  },
  Storage: {
    id: 'Storage ID',
    name: 'Storage Name',
    storage_type: 'Storage Type',
    location: 'Location',
    town: 'Town',
    inventory_count: 'Inventory Count',
    date_created: 'Created At',
  },
}

// Function to format nested object values
export const formatNestedValue = (obj: any, path: string) => {
  return path.split('.').reduce((acc, part) => acc?.[part], obj) ?? ''
}

// Function to format date values
export const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString()
}

// Function to format currency values
export const formatCurrency = (amount: number, currency: string) => {
  return `${currency} ${amount.toLocaleString()}`
}

// Function to format ID values based on model type
export const formatId = (
  id: number,
  modelName: keyof typeof headerMappings
) => {
  switch (modelName) {
    case 'Supplier':
      return `S${id.toString().padStart(3, '0')}`
    case 'Asset':
      return `A${id.toString().padStart(3, '0')}`
    case 'Requisition':
      return `R${id.toString().padStart(3, '0')}`
    case 'Accounting':
      return `INV${id.toString().padStart(3, '0')}`
    default:
      return `I${id.toString().padStart(3, '0')}`
  }
}

// Function to format boolean values
export const formatBoolean = (value: boolean) => {
  return value ? 'Yes' : 'No'
}

// Function to format quantity values
export const formatQuantity = (quantity: number, unit?: string) => {
  return unit ? `${quantity} ${unit}` : quantity.toString()
}
