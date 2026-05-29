/* eslint-disable jsx-a11y/alt-text */
import React from 'react'
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: {
    flexDirection: 'column',
  },
  headerRight: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  logoContainer: {
    width: 100,
    marginBottom: 5,
  },
  logo: {
    width: '100%',
    objectFit: 'contain',
  },
  companyInfo: {
    fontSize: 10,
    color: '#6B7280',
  },
  normalInfo: {
    fontSize: 14,
    color: 'black',
    padding: 2,
  },
  title: {
    fontSize: 18,
    color: '#00695C',
    fontWeight: 'bold',
  },
  table: {
    width: '100%',
    border: '1px solid #E5E7EB',
    marginVertical: 10,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F6F9FC',
    borderBottom: '1px solid #E5E7EB',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1px solid #E5E7EB',
  },
  cell: {
    padding: 8,
    fontSize: 10,
  },
  card: {
    backgroundColor: '#00695C',
    padding: 5,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    display: 'flex',
    width: '100px',
    margin: 'auto',
    marginVertical: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    borderTop: '1px solid #E5E7EB',
    paddingTop: 10,
  },
  mt6: {
    marginTop: 20,
    backgroundColor: '#F6F9FC',
    padding: 15,
  },
  flexRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  leftColumn: {
    width: '70%',
  },
  rightColumn: {
    width: '30%',
    textAlign: 'right',
  },
})

export const QuotationPdf = ({
  id,
  date,
  items,
}: {
  id: string
  date: string
  items: { name: string; quantity: number }[]
}) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.headerContainer}>
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            <Image src={'/Deeprock.png'} style={styles.logo} />
          </View>
          <View>
            <Text style={styles.companyInfo}>WT - 455 556 738</Text>
            <Text style={styles.companyInfo}>65 Clinton Lane</Text>
            <Text style={styles.companyInfo}>Tarkwa, Ghana</Text>
            <Text style={styles.companyInfo}>deeprock@gmail.com</Text>
            <Text style={styles.companyInfo}>
              +233 549 489 849 / +233 549 489 849
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.title}>QUOTATION REQUEST</Text>
          <Text>
            Date: {date} | QR ID: #{id}
          </Text>
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={[styles.cell, { width: '10%' }]}>#</Text>
          <Text style={[styles.cell, { width: '60%' }]}>
            ITEM NAME OR PART NUMBER
          </Text>
          <Text style={[styles.cell, { width: '30%' }]}>REQUEST QUANTITY</Text>
        </View>

        {items.map((item, index) => (
          <View key={index} style={styles.tableRow}>
            <Text style={[styles.cell, { width: '10%' }]}>{index + 1}</Text>
            <Text style={[styles.cell, { width: '60%' }]}>{item.name}</Text>
            <Text style={[styles.cell, { width: '30%' }]}>{item.quantity}</Text>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Text>Authorized by: ___________________</Text>
      </View>
    </Page>
  </Document>
)

export const PurchaseOrderPDF = ({
  id,
  date,
  shipping_method,
  shipping_terms,
  delivery_date,
  supplier_name,
  supplier_address,
  supplier_number,
  items,
  sub_total,
  nhil,
  getFund,
  covidLevy,
  vat,
  total_amount,
}: {
  id: string
  date: string
  shipping_method: string
  shipping_terms: string
  delivery_date: string
  supplier_name: string
  supplier_address: string
  supplier_number: string
  items: {
    item_name: string
    quantity: number
    unit_price: number
    amount: number
  }[]
  sub_total: number
  nhil: number
  getFund: number
  covidLevy: number
  vat: number
  total_amount: number
}) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.headerContainer}>
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            <Image src={'/Deeprock.png'} style={styles.logo} />
          </View>
          <View>
            <Text style={styles.companyInfo}>WT - 455 556 738</Text>
            <Text style={styles.companyInfo}>65 Clinton Lane</Text>
            <Text style={styles.companyInfo}>Tarkwa, Ghana</Text>
            <Text style={styles.companyInfo}>deeprock@gmail.com</Text>
            <Text style={styles.companyInfo}>
              +233 549 489 849 / +233 549 489 849
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.title}>PURCHASE ORDER</Text>
          <Text>Date: {date}</Text>
          <Text>PO ID: #{id}</Text>
        </View>
      </View>

      <View style={styles.headerContainer}>
        <View style={styles.headerLeft}>
          <Text style={styles.card}>VENDOR</Text>
          <View>
            <Text style={styles.normalInfo}>
              Supplier Name: {supplier_name}
            </Text>
            <Text style={styles.normalInfo}>
              Supplier Address: {supplier_address}
            </Text>
            <Text style={styles.normalInfo}>
              Supplier Number: {supplier_number}
            </Text>
          </View>
        </View>
        <View>
          <Text style={styles.card}>SHIP TO</Text>
          <View>
            <Text style={styles.normalInfo}>Storage Name: Headquarters</Text>
            <Text style={styles.normalInfo}>Storage Town: Tarkwa</Text>
            <Text style={styles.normalInfo}>Storage Country: Ghana</Text>
          </View>
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={[styles.cell, { width: '40%' }]}>SHIPPING METHOD</Text>
          <Text style={[styles.cell, { width: '30%' }]}>SHIPPING TERMS</Text>
          <Text style={[styles.cell, { width: '30%' }]}>DELIVERY DATE</Text>
        </View>
        <View style={styles.tableRow}>
          <Text style={[styles.cell, { width: '40%' }]}>{shipping_method}</Text>
          <Text style={[styles.cell, { width: '30%' }]}>{shipping_terms}</Text>
          <Text style={[styles.cell, { width: '30%' }]}>{delivery_date}</Text>
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={[styles.cell, { width: '25%' }]}>ITEM NAME</Text>
          <Text style={[styles.cell, { width: '25%' }]}>QUANTITY</Text>
          <Text style={[styles.cell, { width: '25%' }]}>UNIT PRICE</Text>
          <Text style={[styles.cell, { width: '25%' }]}>AMOUNT</Text>
        </View>
        {items.map((item, index) => (
          <View key={index} style={styles.tableRow}>
            <Text style={[styles.cell, { width: '25%' }]}>
              {item.item_name}
            </Text>
            <Text style={[styles.cell, { width: '25%' }]}>{item.quantity}</Text>
            <Text style={[styles.cell, { width: '25%' }]}>
              GHS {item.unit_price.toFixed(2)}
            </Text>
            <Text style={[styles.cell, { width: '25%' }]}>
              GHS {item.amount.toFixed(2)}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.mt6}>
        <View style={styles.flexRow}>
          <Text style={styles.leftColumn}>Subtotal:</Text>
          <Text style={styles.rightColumn}>GHS {sub_total.toFixed(2)}</Text>
        </View>
        <View style={styles.flexRow}>
          <Text style={styles.leftColumn}>NHIL (2.5%):</Text>
          <Text style={styles.rightColumn}>GHS {nhil.toFixed(2)}</Text>
        </View>
        <View style={styles.flexRow}>
          <Text style={styles.leftColumn}>GETFund Levy (2.5%):</Text>
          <Text style={styles.rightColumn}>GHS {getFund.toFixed(2)}</Text>
        </View>
        <View style={styles.flexRow}>
          <Text style={styles.leftColumn}>Covid-19 Levy (1%):</Text>
          <Text style={styles.rightColumn}>GHS {covidLevy.toFixed(2)}</Text>
        </View>
        <View style={styles.flexRow}>
          <Text style={styles.leftColumn}>VAT (15%):</Text>
          <Text style={styles.rightColumn}>GHS {vat.toFixed(2)}</Text>
        </View>
        <View style={[styles.flexRow, { fontWeight: 'bold' }]}>
          <Text style={styles.leftColumn}>Total Amount:</Text>
          <Text style={styles.rightColumn}>GHS {total_amount.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text>Authorized by: ___________________</Text>
      </View>
    </Page>
  </Document>
)
