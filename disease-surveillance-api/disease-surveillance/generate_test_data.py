import csv

data = []
header = ['patient_id','name','age','gender','height','weight','location','bp','heart_rate','symptom_1','symptom_2','symptom_3','disease','date','severity']

def add_patients(prefix, count, location, disease, date):
    for i in range(count):
        pid = f"{prefix}_{date.replace('-', '')}_{i+1}"
        data.append([pid, 'Test Patient', 30, 'Male', 170, 70, location, '120/80', 80, 'Fever', 'Chills', 'Fatigue', disease, date, 'HIGH'])

# Dengue in Anantapur (HIGH growth > 30%)
add_patients('DENG', 2, 'Anantapur', 'Dengue', '2024-02-01')
add_patients('DENG', 5, 'Anantapur', 'Dengue', '2024-02-02')
add_patients('DENG', 12, 'Anantapur', 'Dengue', '2024-02-03')

# Malaria in Nellore (MEDIUM growth > 10% and <= 30%)
add_patients('MAL', 5, 'Nellore', 'Malaria', '2024-02-01')
add_patients('MAL', 6, 'Nellore', 'Malaria', '2024-02-02') # 20%
add_patients('MAL', 7, 'Nellore', 'Malaria', '2024-02-03') # 16%

# Respiratory in Tenali (LOW growth > 0% and <= 10%)
add_patients('RESP', 10, 'Tenali', 'Respiratory', '2024-02-01')
add_patients('RESP', 10, 'Tenali', 'Respiratory', '2024-02-02') # 0% => STABLE
add_patients('RESP', 11, 'Tenali', 'Respiratory', '2024-02-03') # 10% => LOW

# Chikungunya in Ongole (STABLE growth <= 0%)
add_patients('CHIK', 8, 'Ongole', 'Chikungunya', '2024-02-01')
add_patients('CHIK', 8, 'Ongole', 'Chikungunya', '2024-02-02') # 0% => STABLE
add_patients('CHIK', 5, 'Ongole', 'Chikungunya', '2024-02-03') # -37.5% => STABLE

with open('ap_patients_updated.csv', 'w', newline='') as f:
    writer = csv.writer(f)
    writer.writerow(header)
    writer.writerows(data)
