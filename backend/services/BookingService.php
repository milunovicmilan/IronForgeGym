<?php
require_once __DIR__ . '/BaseService.php';
require_once __DIR__ . '/../dao/BookingDao.php';
require_once __DIR__ . '/../dao/ClassDao.php';
require_once __DIR__ . '/../dao/UserDao.php';
class BookingService extends BaseService {
    protected array $fields = ['user_id', 'class_id', 'status'];
    public function __construct() { parent::__construct(new BookingDao(), 'Booking'); }
    protected function validate(array $data, ?int $id = null): void {
        Validator::required($data, ['user_id', 'class_id', 'status']);
        Validator::integer($data['user_id'], 'user_id');
        Validator::integer($data['class_id'], 'class_id');
        Validator::choice($data['status'], 'status', ['booked', 'cancelled']);
        if (!(new UserDao())->getById($data['user_id'])) { throw new ValidationException('The selected user does not exist.'); }
        $class = (new ClassDao())->getById($data['class_id']);
        if (!$class) { throw new ValidationException('The selected class does not exist.'); }
        if ($data['status'] === 'booked') {
            if ($class['schedule_time'] <= date('Y-m-d H:i:s')) { throw new ValidationException('This class has already started.'); }
            $existing = $this->dao->checkIfUserBooked($data['user_id'], $data['class_id']);
            if ($existing && (int)$existing['booking_id'] !== $id) { throw new ValidationException('This user already booked the class.'); }
            $current = $id === null ? false : $this->dao->getById($id);
            // An unchanged active booking already occupies a seat.
            if ((!$current || $current['status'] !== 'booked') &&
                $this->dao->countActiveByClass($data['class_id']) >= (int)$class['capacity']) {
                throw new ValidationException('This class is full.');
            }
        }
    }
    /** Same URL, different data: admins get every booking, a user only their own. */
    public function getAllFor(?array $currentUser): array {
        if ($currentUser === null || $this->isAdmin($currentUser)) { return $this->dao->getAllWithDetails(); }
        return $this->dao->getByUser($currentUser['id']);
    }
    public function getByIdFor($id, ?array $currentUser): array {
        $booking = $this->find($id);                 // 404 if it does not exist
        $this->checkOwner($booking, $currentUser);   // 403 if it is not yours
        return $booking;
    }
    public function create(array $data, ?array $currentUser = null): array {
        if ($currentUser !== null && !$this->isAdmin($currentUser)) {
            // A user always books for THEMSELVES: user_id and status from the body are ignored.
            $data['user_id'] = $currentUser['id'];
            unset($data['status']);
        } elseif ($currentUser !== null) {
            $data += ['user_id' => $currentUser['id']];
        }
        $data += ['status' => 'booked'];
        Validator::required($data, ['class_id']);
        Validator::integer($data['class_id'], 'class_id');
        return (new ClassDao())->withLockedRow($data['class_id'], fn() => parent::create($data));
    }
    public function update($id, array $data): array {
        $current = $this->find($id);
        foreach (['user_id', 'class_id'] as $field) {
            if (array_key_exists($field, $data)) {
                Validator::integer($data[$field], $field);
                if ((int)$data[$field] !== (int)$current[$field]) {
                    throw new ValidationException('A booking cannot be moved. Cancel it and create a new booking.');
                }
            }
        }
        return (new ClassDao())->withLockedRow($current['class_id'], fn() => parent::update($id, $data));
    }
    public function cancel($id, ?array $currentUser = null): array {
        $booking = $this->find($id);
        $this->checkOwner($booking, $currentUser);
        return $this->update($id, ['status' => 'cancelled']);
    }
    public function getByUser($id, ?array $currentUser = null): array {
        Validator::integer($id, 'user_id');
        $this->checkOwner(['user_id' => $id], $currentUser);
        if (!(new UserDao())->getById($id)) { throw new NotFoundException('User not found.'); }
        return $this->dao->getByUser($id);
    }
    public function getByClass($id): array {
        Validator::integer($id, 'class_id');
        if (!(new ClassDao())->getById($id)) { throw new NotFoundException('Class not found.'); }
        return $this->dao->getByClass($id);
    }
}
