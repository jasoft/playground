import pygame
import sys
import math
from pygame.math import Vector2

# 初始化Pygame
pygame.init()

# 设置窗口尺寸
width, height = 800, 600
screen = pygame.display.set_mode((width, height))
pygame.display.set_caption("重力弹球")
clock = pygame.time.Clock()

# 定义颜色
WHITE = (255, 255, 255)
RED = (255, 0, 0)
BLACK = (0, 0, 0)

# 物理参数
center = Vector2(width // 2, height // 2)
shape_width = 400
shape_height = 300
ball_radius = 10
ball_pos = Vector2(width // 2 + 50, height // 2)
ball_vel = Vector2(5, 0)  # 初始水平速度
theta = 0
rotation_speed = 1

# 新增物理参数
gravity = 0.5  # 重力加速度
restitution = 0.92  # 弹力系数（0-1）
friction = 0.85  # 滚动摩擦系数（0-1）


def rotate_point(point, angle):
    """旋转点（弧度）"""
    cos = math.cos(angle)
    sin = math.sin(angle)
    return Vector2(point.x * cos - point.y * sin, point.x * sin + point.y * cos)


while True:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            pygame.quit()
            sys.exit()

    # 应用重力
    ball_vel.y += gravity

    # 更新旋转角度
    theta += rotation_speed
    theta_rad = math.radians(theta)

    # 更新球的位置
    ball_pos += ball_vel

    # 坐标转换
    relative_pos = ball_pos - center
    local_pos = rotate_point(relative_pos, -theta_rad)
    local_vel = rotate_point(ball_vel, -theta_rad)

    # 有效边界（考虑球半径）
    eff_width = shape_width / 2 - ball_radius
    eff_height = shape_height / 2 - ball_radius

    # 碰撞响应（带摩擦和恢复系数）
    collision = False
    if local_pos.x < -eff_width:
        local_pos.x = -eff_width
        local_vel.x *= -restitution  # X方向反弹
        local_vel.y *= friction  # Y方向摩擦
        collision = True
    elif local_pos.x > eff_width:
        local_pos.x = eff_width
        local_vel.x *= -restitution
        local_vel.y *= friction
        collision = True

    if local_pos.y < -eff_height:
        local_pos.y = -eff_height
        local_vel.y *= -restitution  # Y方向反弹
        local_vel.x *= friction  # X方向摩擦
        collision = True
    elif local_pos.y > eff_height:
        local_pos.y = eff_height
        local_vel.y *= -restitution
        local_vel.x *= friction
        collision = True

    # 速度限制防止数值不稳定
    if local_vel.length() < 0.1:
        local_vel = Vector2(0, 0)

    # 坐标转换回全局
    ball_pos = center + rotate_point(local_pos, theta_rad)
    ball_vel = rotate_point(local_vel, theta_rad)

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
    pygame.draw.circle(screen, RED, (int(ball_pos.x), int(ball_pos.y)), ball_radius)

    pygame.display.flip()
    clock.tick(60)
