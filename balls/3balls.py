import pygame
import sys
import math
from pygame.math import Vector2

# 初始化Pygame
pygame.init()

# 设置窗口尺寸
width, height = 800, 600
screen = pygame.display.set_mode((width, height))
pygame.display.set_caption("多球碰撞模拟")
clock = pygame.time.Clock()

# 定义颜色
WHITE = (255, 255, 255)
RED = (255, 0, 0)
BLUE = (0, 0, 255)
BLACK = (0, 0, 0)

# 物理参数
center = Vector2(width // 2, height // 2)
shape_width = 400
shape_height = 300
ball_radius = 10
theta = 0
rotation_speed = 1

# 新增参数
gravity = 0.5
restitution = 0.92  # 边界弹力
friction = 0.85  # 边界摩擦
restitution_ball = 0.95  # 球间弹力

# 初始化三个球
balls = [
    {
        "pos": Vector2(width // 2 + 100, height // 2),
        "vel": Vector2(-3, 0),
        "radius": ball_radius,
    },
    {
        "pos": Vector2(width // 2 - 100, height // 2),
        "vel": Vector2(3, 0),
        "radius": ball_radius,
    },
    {
        "pos": Vector2(width // 2, height // 2 - 100),
        "vel": Vector2(0, 5),
        "radius": ball_radius,
    },
]


def rotate_point(point, angle):
    """旋转点（弧度）"""
    cos = math.cos(angle)
    sin = math.sin(angle)
    return Vector2(point.x * cos - point.y * sin, point.x * sin + point.y * cos)


def handle_ball_collision(b1, b2):
    """处理球体碰撞"""
    delta = b1["pos"] - b2["pos"]
    distance = delta.length()
    min_dist = b1["radius"] + b2["radius"]

    if distance < min_dist and distance > 0:
        # 位置修正
        direction = delta.normalize()
        overlap = (min_dist - distance) / 2
        b1["pos"] += direction * overlap
        b2["pos"] -= direction * overlap

        # 速度交换
        relative_vel = b1["vel"] - b2["vel"]
        normal = direction
        vel_along_normal = relative_vel.dot(normal)

        if vel_along_normal > 0:
            return

        # 计算碰撞冲量
        e = restitution_ball
        impulse = -(1 + e) * vel_along_normal / (1 / 1 + 1 / 1)  # 假设质量均为1
        impulse_vec = normal * impulse

        # 更新速度
        b1["vel"] += impulse_vec
        b2["vel"] -= impulse_vec


while True:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            pygame.quit()
            sys.exit()

    # 更新旋转角度
    theta += rotation_speed
    theta_rad = math.radians(theta)

    # 应用物理
    for ball in balls:
        # 重力加速度
        ball["vel"].y += gravity
        # 更新位置
        ball["pos"] += ball["vel"]

    # 球间碰撞检测
    for i in range(len(balls)):
        for j in range(i + 1, len(balls)):
            handle_ball_collision(balls[i], balls[j])

    # 边界碰撞检测
    for ball in balls:
        # 转换为局部坐标系
        relative_pos = ball["pos"] - center
        local_pos = rotate_point(relative_pos, -theta_rad)
        local_vel = rotate_point(ball["vel"], -theta_rad)

        # 有效边界
        eff_width = shape_width / 2 - ball["radius"]
        eff_height = shape_height / 2 - ball["radius"]

        # 边界响应
        collision = False
        if local_pos.x < -eff_width:
            local_pos.x = -eff_width
            local_vel.x *= -restitution
            local_vel.y *= friction
            collision = True
        elif local_pos.x > eff_width:
            local_pos.x = eff_width
            local_vel.x *= -restitution
            local_vel.y *= friction
            collision = True

        if local_pos.y < -eff_height:
            local_pos.y = -eff_height
            local_vel.y *= -restitution
            local_vel.x *= friction
            collision = True
        elif local_pos.y > eff_height:
            local_pos.y = eff_height
            local_vel.y *= -restitution
            local_vel.x *= friction
            collision = True

        # 速度限制
        if local_vel.length() < 0.1:
            local_vel = Vector2(0, 0)

        # 转换回全局坐标系
        ball["pos"] = center + rotate_point(local_pos, theta_rad)
        ball["vel"] = rotate_point(local_vel, theta_rad)

    # 绘制场景
    screen.fill(BLACK)

    # 绘制旋转矩形
    corners = [
        Vector2(-shape_width / 2, -shape_height / 2),
        Vector2(shape_width / 2, -shape_height / 2),
        Vector2(shape_width / 2, shape_height / 2),
        Vector2(-shape_width / 2, shape_height / 2),
    ]
    rotated_corners = [center + rotate_point(p, theta_rad) for p in corners]
    pygame.draw.polygon(screen, WHITE, [tuple(p) for p in rotated_corners], 3)

    # 绘制球体
    colors = [RED, BLUE, (0, 255, 0)]
    for idx, ball in enumerate(balls):
        pygame.draw.circle(
            screen,
            colors[idx],
            (int(ball["pos"].x), int(ball["pos"].y)),
            ball["radius"],
        )

    pygame.display.flip()
    clock.tick(60)
