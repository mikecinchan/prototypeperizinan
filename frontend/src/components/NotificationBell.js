import React, { useState, useEffect } from 'react';
import { notificationAPI } from '../services/api';

function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadNotificationCount();
    // Poll for new notifications every 60 seconds
    const interval = setInterval(loadNotificationCount, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadNotificationCount = async () => {
    try {
      const res = await notificationAPI.getCount();
      setUnreadCount(res.data.unread);
    } catch (error) {
      console.error('Failed to load notification count:', error);
    }
  };

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationAPI.getUnread();
      setNotifications(res.data);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBellClick = () => {
    if (!showDropdown) {
      loadNotifications();
    }
    setShowDropdown(!showDropdown);
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      setNotifications(notifications.filter(n => n.id !== id));
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const getNotificationStyle = (type) => {
    if (type === 'due-today') return styles.notificationDueSoon;
    if (type.startsWith('overdue-')) return styles.notificationOverdue;
    return styles.notificationDefault;
  };

  return (
    <div style={styles.container}>
      <button onClick={handleBellClick} style={styles.bellButton}>
        <span style={styles.bellIcon}>🔔</span>
        {unreadCount > 0 && (
          <span style={styles.badge}>{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
      </button>

      {showDropdown && (
        <div style={styles.dropdown}>
          <div style={styles.dropdownHeader}>
            <h4 style={styles.dropdownTitle}>Notifications</h4>
            {notifications.length > 0 && (
              <button onClick={handleMarkAllAsRead} style={styles.markAllButton}>
                Mark all as read
              </button>
            )}
          </div>

          <div style={styles.notificationList}>
            {loading ? (
              <div style={styles.loading}>Loading...</div>
            ) : notifications.length === 0 ? (
              <div style={styles.emptyState}>No new notifications</div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  style={getNotificationStyle(notification.type)}
                >
                  <div style={styles.notificationHeader}>
                    <strong style={styles.projectName}>{notification.projectName}</strong>
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      style={styles.closeButton}
                    >
                      ×
                    </button>
                  </div>
                  <div style={styles.taskName}>{notification.taskLabel}</div>
                  <div style={styles.message}>{notification.message}</div>
                  <div style={styles.timestamp}>
                    {new Date(notification.createdAt).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {showDropdown && (
        <div style={styles.overlay} onClick={() => setShowDropdown(false)} />
      )}
    </div>
  );
}

const styles = {
  container: {
    position: 'relative',
  },
  bellButton: {
    position: 'relative',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    fontSize: '24px',
    outline: 'none',
  },
  bellIcon: {
    display: 'inline-block',
  },
  badge: {
    position: 'absolute',
    top: '2px',
    right: '2px',
    background: '#dc2626',
    color: 'white',
    borderRadius: '10px',
    padding: '2px 6px',
    fontSize: '10px',
    fontWeight: 'bold',
    minWidth: '18px',
    textAlign: 'center',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 998,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: '8px',
    width: '400px',
    maxHeight: '500px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
    zIndex: 999,
    overflow: 'hidden',
    border: '1px solid #e5e7eb',
  },
  dropdownHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#f9fafb',
  },
  dropdownTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: '600',
    color: '#1f2937',
  },
  markAllButton: {
    background: 'transparent',
    border: 'none',
    color: '#0ea5e9',
    fontSize: '12px',
    cursor: 'pointer',
    padding: '4px 8px',
    fontWeight: '500',
  },
  notificationList: {
    maxHeight: '400px',
    overflowY: 'auto',
  },
  loading: {
    padding: '20px',
    textAlign: 'center',
    color: '#6b7280',
  },
  emptyState: {
    padding: '40px 20px',
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: '14px',
  },
  notificationDefault: {
    padding: '12px 16px',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: 'white',
    transition: 'background-color 0.2s',
  },
  notificationDueSoon: {
    padding: '12px 16px',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#fef3c7',
    transition: 'background-color 0.2s',
  },
  notificationOverdue: {
    padding: '12px 16px',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#fee2e2',
    transition: 'background-color 0.2s',
  },
  notificationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '4px',
  },
  projectName: {
    fontSize: '14px',
    color: '#1f2937',
    fontWeight: '600',
  },
  closeButton: {
    background: 'transparent',
    border: 'none',
    fontSize: '20px',
    color: '#9ca3af',
    cursor: 'pointer',
    padding: 0,
    width: '20px',
    height: '20px',
    lineHeight: '20px',
  },
  taskName: {
    fontSize: '13px',
    color: '#4b5563',
    marginBottom: '4px',
    fontWeight: '500',
  },
  message: {
    fontSize: '12px',
    color: '#6b7280',
    marginBottom: '4px',
  },
  timestamp: {
    fontSize: '11px',
    color: '#9ca3af',
  },
};

export default NotificationBell;
