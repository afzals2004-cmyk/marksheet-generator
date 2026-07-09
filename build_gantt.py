import matplotlib.pyplot as plt
import matplotlib.dates as mdates
import pandas as pd
from datetime import datetime

# Define Task timeline (Dec 2025 to Mar 2026)
tasks = [
    ("Requirement Gathering", "2025-12-01", "2025-12-25"),
    ("System Design", "2025-12-20", "2026-01-20"),
    ("Frontend UI Development", "2026-01-10", "2026-02-15"),
    ("Backend API & Database", "2026-01-15", "2026-02-25"),
    ("System Integration & Testing", "2026-02-20", "2026-03-20"),
    ("Final Documentation & Handover", "2026-03-10", "2026-03-31"),
]

df = pd.DataFrame(tasks, columns=['Task', 'Start', 'End'])
df['Start'] = pd.to_datetime(df['Start'])
df['End'] = pd.to_datetime(df['End'])
df['Duration'] = df['End'] - df['Start']

fig, ax = plt.subplots(figsize=(10, 5))

# Vibrant color palette for the flat look
colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088fe', '#00c49f']
colors.reverse() # Reverse to match task iteration

# Plot horizontal bars
# We iterate in reverse so the first task appears at the top of the graph
for i, task in enumerate(reversed(df['Task'].tolist())):
    task_df = df[df['Task'] == task]
    start_date = task_df['Start'].iloc[0]
    duration = task_df['Duration'].iloc[0].days
    ax.barh(task, duration, left=start_date, color=colors[i % len(colors)], height=0.5, edgecolor='black', zorder=3)

# Formatting the x-axis to show proper exact month intervals
ax.xaxis.set_major_locator(mdates.MonthLocator())
ax.xaxis.set_major_formatter(mdates.DateFormatter('%b %Y'))

# Adding title and labels
plt.title('Automated Marksheet Generator - Project Schedule (4 Months)', fontsize=14, fontweight='bold', pad=15)
plt.xlabel('Timeline', fontsize=12, labelpad=10)

# Add grid lines behind the bars
plt.grid(axis='x', linestyle='--', alpha=0.6, zorder=0)

# Clean up axes and layout
ax.spines['top'].set_visible(False)
ax.spines['right'].set_visible(False)
plt.tight_layout()

# Save perfectly crisp output
plt.savefig('accurate_gantt_chart.png', dpi=300, bbox_inches='tight')
print("Gantt chart strictly plotted and saved as accurate_gantt_chart.png")
