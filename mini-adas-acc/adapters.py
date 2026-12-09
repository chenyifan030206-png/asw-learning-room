"""内存适配器：替代暂时不存在的真实通信。"""
class MemoryInput:
    def __init__(self, frames):
        # 固定输入序列，游标由适配器自己拥有。
        self._frames = tuple(frames)
        self._index = 0

    @property
    def consumed(self):
        """已读取的帧数；外部不直接修改游标。"""
        return self._index

    def read(self):
        # 没有帧时不能凭空生成健康无目标报告。
        if self._index >= len(self._frames):
            raise EOFError("输入序列已经结束")
        frame = self._frames[self._index]
        self._index += 1
        return frame

class MemoryOutput:
    def __init__(self):
        # 每个输出适配器拥有自己的记录列表。
        self._records = []

    def write(self, decision):
        self._records.append(decision)

    @property
    def records(self):
        # 返回元组快照，不把内部可变列表直接交给调用者。
        return tuple(self._records)
