<?php
require_once __DIR__ . '/BaseDao.php';

class UserMembershipDao extends BaseDao {
   public function __construct() {
       parent::__construct("user_memberships", "user_membership_id");
   }

   public function getByUser($userId) {
       $stmt = $this->connection->prepare("
           SELECT um.*, m.name as membership_name, m.price 
           FROM user_memberships um
           JOIN memberships m ON um.membership_id = m.membership_id
           WHERE um.user_id = :user_id
           ORDER BY um.start_date DESC
       ");
       $stmt->bindParam(':user_id', $userId);
       $stmt->execute();
       return $stmt->fetchAll();
   }

   /** All memberships with the member's name and the plan name (admin panel). */
   public function getAllWithDetails() {
       $stmt = $this->connection->prepare("
           SELECT um.*, u.full_name AS user_name, u.email AS user_email,
                  m.name AS membership_name, m.price
           FROM user_memberships um
           LEFT JOIN users u ON um.user_id = u.user_id
           LEFT JOIN memberships m ON um.membership_id = m.membership_id
           ORDER BY um.start_date DESC
       ");
       $stmt->execute();
       return $stmt->fetchAll();
   }

   /** The last day covered by any of the user's memberships (null if none). */
   public function getLastEndDate($userId) {
       $stmt = $this->connection->prepare("SELECT MAX(end_date) FROM user_memberships WHERE user_id = :user_id");
       $stmt->execute(['user_id' => $userId]);
       return $stmt->fetchColumn() ?: null;
   }

   public function getActiveMembership($userId) {
       $stmt = $this->connection->prepare("
           SELECT um.*, m.name, m.description, m.price 
           FROM user_memberships um
           JOIN memberships m ON um.membership_id = m.membership_id
           WHERE um.user_id = :user_id 
           AND um.start_date <= CURDATE()
           AND um.end_date >= CURDATE()
           ORDER BY um.end_date DESC
           LIMIT 1
       ");
       $stmt->bindParam(':user_id', $userId);
       $stmt->execute();
       return $stmt->fetch();
   }

   public function getExpiredMemberships($userId) {
       $stmt = $this->connection->prepare("
           SELECT um.*, m.name 
           FROM user_memberships um
           JOIN memberships m ON um.membership_id = m.membership_id
           WHERE um.user_id = :user_id 
           AND um.end_date < CURDATE()
       ");
       $stmt->bindParam(':user_id', $userId);
       $stmt->execute();
       return $stmt->fetchAll();
   }

    public function findOverlapping($userId, $start, $end, $exceptId = 0) {
        $stmt = $this->connection->prepare('SELECT * FROM user_memberships WHERE user_id = :user_id AND start_date <= :end_date AND end_date >= :start_date AND user_membership_id <> :except_id LIMIT 1');
        $stmt->execute(['user_id' => $userId, 'start_date' => $start, 'end_date' => $end, 'except_id' => $exceptId]);
        return $stmt->fetch();
    }

}
